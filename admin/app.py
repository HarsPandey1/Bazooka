
import traceback
from flask import Flask, render_template_string
from supabase import create_client, Client

url: str = "https://bbokqzqfjzndcybjnavc.supabase.co"
key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJib2txenFmanpuZGN5YmpuYXZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NTY5ODMsImV4cCI6MjA5MjAzMjk4M30.LrRe_ukHPyhhVKhg84hFrjtqJh6EtwjkH0rfe4xSoPc"

supabase: Client = create_client(url, key)

app = Flask(__name__)

@app.route('/')
def home():
    return '''
    <h1>Admin Dashboard</h1>
    <p>This is the starting point for our admin dashboard.</p>
    <a href="/dashboard">View Student Insights</a>
    '''

@app.route('/dashboard')
def dashboard():
    table_rows = ""
    try:
        # Fetch all profiles, attempts, and error logs in parallel
        profiles_response, attempts_response, error_logs_response = supabase.table('profiles').select("id, full_name").execute(), supabase.table('attempts').select('user_id, is_correct, time_taken_sec').execute(), supabase.table('error_logs').select('user_id').execute()

        if not profiles_response.data:
            return "Error: No user profiles found."

        # Create dictionaries for quick lookups
        attempts_by_user = {}
        for attempt in attempts_response.data:
            user_id = attempt['user_id']
            if user_id not in attempts_by_user:
                attempts_by_user[user_id] = []
            attempts_by_user[user_id].append(attempt)

        errors_by_user = {}
        for error in error_logs_response.data:
            user_id = error['user_id']
            if user_id not in errors_by_user:
                errors_by_user[user_id] = True

        for user in profiles_response.data:
            user_id = user['id']
            average_score_html = "N/A"
            time_in_app_html = "N/A"
            technical_issues_html = "No"

            if user_id in attempts_by_user:
                user_attempts = attempts_by_user[user_id]
                total_attempts = len(user_attempts)
                correct_attempts = sum(1 for attempt in user_attempts if attempt['is_correct'])
                average_score = (correct_attempts / total_attempts) * 100 if total_attempts > 0 else 0
                average_score_html = f"{average_score:.2f}%"

                total_time_sec = sum(attempt.get('time_taken_sec', 0) for attempt in user_attempts)
                time_in_app_html = f"{total_time_sec / 60:.2f} minutes"

            if user_id in errors_by_user:
                technical_issues_html = "Yes"

            table_rows += f'''
                <tr>
                    <td>{user["full_name"]}</td>
                    <td>{average_score_html}</td>
                    <td>{time_in_app_html}</td>
                    <td>{technical_issues_html}</td>
                </tr>
            '''

    except Exception as e:
        # Log general error
        supabase.table('error_logs').insert({
            "error_message": str(e),
            "stack_trace": traceback.format_exc()
        }).execute()
        return "An unexpected error occurred. The development team has been notified."

    return f'''
    <h1>Student Insights</h1>
    <table border="1">
        <thead>
            <tr>
                <th>Student Name</th>
                <th>Average Score</th>
                <th>Time in App</th>
                <th>Technical Issues</th>
            </tr>
        </thead>
        <tbody>
            {table_rows}
        </tbody>
    </table>
    '''

if __name__ == '__main__':
    app.run(debug=True, port=5001)
