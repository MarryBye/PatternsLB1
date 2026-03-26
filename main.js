import { Admin, Moderator, User, SuperAdmin, database } from "./classes.js";

database.addUser(new User(
    'Alice',
    'alice@example.com',
    'password123'
));

database.addUser(new Moderator(
    'Bob',
    'bob@example.com',
    'password123'
));

database.addUser(new Admin(
    'Charlie',
    'charlie@example.com',
    'password123'
));

database.addUser(new SuperAdmin(
    'Dave',
    'dave@example.com',
    'password123'
));

let logged_as = null;

function get_actions() {
    let actions = [];
    actions.push('Profile', "Change self password", 'Logout');

    if (logged_as.getRole() === 'admin' || logged_as.getRole() === 'superadmin') {
        actions.push('Delete user', 'Reset password');
    }
    if (logged_as.getRole() === 'superadmin') {
        actions.push('Create admin');
    }
    if (logged_as.getRole() === 'moderator') {
        actions.push('Warn user', 'Mute user');
    }

    return actions;
}

function authenticate() {
    const email = prompt('Enter your email:');
    const password = prompt('Enter your password:');
    const user = database.authenticateUser(email, password);
    if (user) {
        console.log(`Welcome, ${user.name}! You are logged in as a ${user.getRole()}.`);
    } else {
        console.log('Invalid email or password. Please try again.');
    }
    return user;
}

while (true) {
    if (logged_as === null) {
        logged_as = authenticate();
    } else {
        const actions = get_actions(logged_as);
        let action = prompt(`Available actions: ${actions.join(', ')}. Please enter an action:`);
        if (actions.includes(action)) {
            console.log(`You selected: ${action}`);
            
            // Public actions
            if (action === 'Logout') {
                logged_as = null;
                console.log('You have been logged out.');
            }

            if (action === 'Change self password') {
                const newPassword = prompt('Enter your new password:');
                logged_as.changePassword(newPassword);
            }

            if (action === 'Profile') {
                console.log(logged_as.getInfo());
            }
            
            // Superadmin actions
            if (action === 'Create admin') {
                const newAdminEmail = prompt('Enter the email of the new admin:');
                const newAdminPassword = prompt('Enter the password for the new admin:');
                database.addUser(new Admin(newAdminEmail, newAdminEmail, newAdminPassword));
            }

            // Admin actions
            if (action === 'Delete user') {
                const emailToDelete = prompt('Enter the email of the user to delete:');
                logged_as.deleteUser(database.getUserByEmail(emailToDelete));
            }

            if (action === 'Reset password') {
                const emailToReset = prompt('Enter the email of the user to reset password:');
                const newPassword = prompt('Enter the new password:');
                logged_as.resetPassword(database.getUserByEmail(emailToReset), newPassword);
            }

            // Moderator actions
            if (action === 'Warn user') {
                const emailToWarn = prompt('Enter the email of the user to warn:');
                logged_as.warnUser(database.getUserByEmail(emailToWarn));
            }

            if (action === 'Mute user') {
                const emailToMute = prompt('Enter the email of the user to mute:');
                const duration = parseInt(prompt('Enter the duration of the mute in seconds:'));
                logged_as.muteUser(database.getUserByEmail(emailToMute), duration);
            }

        } else {
            console.log('Invalid action. Please try again.');
        }
    }
}