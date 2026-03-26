class Database {
    #users = [];

    addUser(user) {
        this.#users.push(user);
    }

    deleteUser(user) {
        this.#users = this.#users.filter(u => u !== user);
    }

    getUserByEmail(email) {
        return this.#users.find(user => user.email === email);
    }

    getAllUsers() {
        return this.#users;
    }

    authenticateUser(email, password) {
        const user = this.getUserByEmail(email);
        if (user && user.checkPassword(password)) {
            return user;
        } else {
            return null;
        }
    }

    generateId() {
        return this.#users.length > 0 ? Math.max(...this.#users.map(u => u.id)) + 1 : 1;
    }
}

export const database = new Database();

export class User {
    id = database.generateId();
    name;
    email;
    #password;
    role = 'user';

    #warns = 0;
    #mute_duration = 0;

    is_muted = false;

    constructor(name, email, password) {
        this.name = name;
        this.email = email;
        this.#password = password;
    }

    getInfo() {
        return `ID: ${this.id}, Name: ${this.name}, Email: ${this.email}, Role: ${this.role}, Warns: ${this.#warns}, Muted: ${this.is_muted ? `Yes, duration: ${this.#mute_duration} seconds` : 'No'}`;
    }

    checkPassword(password) {
        return this.#password === password;
    }

    getRole() {
        return this.role;
    }

    changePassword(newPassword) {
        this.#password = newPassword;
    }

    receiveWarning() {
        this.#warns++;
        if (this.#warns >= 3) {
            this.mute(60);
            this.#warns = 0;
        }
    }

    mute(duration) {
        this.is_muted = true;
        this.#mute_duration = duration;
    }
}

export class Moderator extends User {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = 'moderator';
    }

    warnUser(user) {
        if (database.getAllUsers().includes(user)) {
            user.receiveWarning();
        } else {
            console.log('User not found in the database.');
        }
    }

    muteUser(user, duration) {
        if (database.getAllUsers().includes(user)) {
            user.mute(duration);
        } else {
            console.log('User not found in the database.');
        }
    }
}

export class Admin extends User {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = 'admin';
    }

    deleteUser(user) {
        if (database.getAllUsers().includes(user)) {
            database.deleteUser(user);
        } else {
            console.log('User not found in the database.');
        }
    }

    resetPassword(user, newPassword) {
        if (database.getAllUsers().includes(user)) {
            user.changePassword(newPassword);
        } else {
            console.log('User not found in the database.');
        }
    }
}

export class SuperAdmin extends Admin {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = 'superadmin';
    }

    createAdmin(name, email, password) {
        database.addUser(new Admin(name, email, password));
        return newAdmin;
    }
}