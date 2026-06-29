document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        // Fetch the user database from localStorage
        const existingUsers = JSON.parse(localStorage.getItem('finTrackUsers')) || {};

        // Verify if user exists and password matches
        if (existingUsers[username] && existingUsers[username].password === password) {
            alert('Login successful! Redirecting...');
            
            // Optional: Store the active session user
            localStorage.setItem('currentUser', username); 
            
            window.location.href = 'dashboard.html';
        } else {
            alert('Invalid username or password. Please try again.');
        }
    });
});
