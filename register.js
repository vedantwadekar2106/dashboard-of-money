document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');

    registerForm.addEventListener('submit', (event) => {
        event.preventDefault();

        // 1. Extract and clean user inputs
        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value;

        // 2. Validate password length
        if (password.length < 6) {
            alert('Password must be at least 6 characters long.');
            return;
        }

        // 3. Retrieve existing users database from localStorage
        const existingUsers = JSON.parse(localStorage.getItem('finTrackUsers')) || {};

        // 4. Check if the username is already taken
        if (existingUsers[username]) {
            alert('Username already exists. Please choose a different one.');
            return;
        }

        // 5. Add the new user account to the object
        existingUsers[username] = {
            password: password,
            createdAt: new Date().toISOString()
        };

        // 6. Save the updated database back to localStorage
        localStorage.setItem('finTrackUsers', JSON.stringify(existingUsers));

        // 7. Success notification and redirect to login
        alert('Registration successful! Redirecting to login page...');
        window.location.href = 'index.html';
    });
});
