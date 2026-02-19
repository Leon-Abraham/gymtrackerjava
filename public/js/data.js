/**
 * GymTracker – client-side data layer
 * Uses localStorage (users, workouts) and sessionStorage (current user)
 */
(function () {
  'use strict';
  var USERS_KEY = 'gym_users';
  var WORKOUTS_KEY = 'gym_workouts';
  var NEXT_USER_ID = 'gym_next_user_id';
  var NEXT_WORKOUT_ID = 'gym_next_workout_id';
  var CURRENT_USER_KEY = 'gym_current_user';

  function getUsers() {
    try { var raw = localStorage.getItem(USERS_KEY); return raw ? JSON.parse(raw) : []; }
    catch (e) { return []; }
  }
  function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
  function getWorkouts() {
    try { var raw = localStorage.getItem(WORKOUTS_KEY); return raw ? JSON.parse(raw) : []; }
    catch (e) { return []; }
  }
  function saveWorkouts(workouts) { localStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts)); }
  function nextId(key) { var n = parseInt(localStorage.getItem(key) || '0', 10) + 1; localStorage.setItem(key, String(n)); return n; }

  function hashPassword(password) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(password + 'gym_salt'))
      .then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
  }

  function getUserByUsername(username) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) { if (users[i].username === username) return users[i]; }
    return null;
  }
  function getCurrentUser() {
    try { var raw = sessionStorage.getItem(CURRENT_USER_KEY); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  }
  function setCurrentUser(user) {
    if (user) sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(CURRENT_USER_KEY);
  }

  function login(username, password) {
    var user = getUserByUsername(username);
    if (!user) return Promise.resolve(null);
    return hashPassword(password).then(function (hash) {
      if (user.passwordHash !== hash) return null;
      setCurrentUser({ id: user.id, username: user.username });
      return { id: user.id, username: user.username };
    });
  }
  function logout() { setCurrentUser(null); }
  function signup(username, password, email, options) {
    options = options || {};
    if (getUserByUsername(username)) return Promise.resolve(null);
    return hashPassword(password).then(function (hash) {
      var id = nextId(NEXT_USER_ID);
      var user = { id: id, username: username, passwordHash: hash, email: email || '', lastPaymentDate: null, expiryDate: null };
      var users = getUsers(); users.push(user); saveUsers(users);
      if (!options.skipLogin) setCurrentUser({ id: user.id, username: user.username });
      return { id: user.id, username: user.username };
    });
  }

  function getWorkoutsByUser(userId) {
    return getWorkouts().filter(function (w) { return w.userId === userId; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
  }
  function workoutExistsOnDate(userId, dateStr) {
    return getWorkoutsByUser(userId).some(function (w) { return String(w.date).indexOf(dateStr) === 0; });
  }
  function addWorkout(userId, visitedAt) {
    if (workoutExistsOnDate(userId, visitedAt.slice(0, 10))) return false;
    var workouts = getWorkouts();
    workouts.push({ id: nextId(NEXT_WORKOUT_ID), userId: userId, date: visitedAt });
    saveWorkouts(workouts);
    return true;
  }

  function updatePayment(userId, paymentDate, expiryDate) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === userId) { users[i].lastPaymentDate = paymentDate; users[i].expiryDate = expiryDate; saveUsers(users); return true; }
    }
    return false;
  }
  function getUserById(userId) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) { if (users[i].id === userId) return users[i]; }
    return null;
  }
  function seedDemoUser() {
    if (getUserByUsername('user1')) return Promise.resolve();
    return hashPassword('password123').then(function (hash) {
      var id = nextId(NEXT_USER_ID);
      var now = new Date().toISOString().slice(0, 10);
      var exp = new Date(); exp.setFullYear(exp.getFullYear() + 1);
      var user = { id: id, username: 'user1', passwordHash: hash, email: 'user1@example.com', lastPaymentDate: now, expiryDate: exp.toISOString().slice(0, 10) };
      var users = getUsers(); users.push(user); saveUsers(users);
      /* do NOT call setCurrentUser - demo user should not be auto-logged in */
    });
  }

  function getMonthlyGoal(userId) {
    try {
      var raw = localStorage.getItem('gym_goal_' + userId);
      return raw ? parseInt(raw, 10) : 8;
    } catch (e) { return 8; }
  }
  function setMonthlyGoal(userId, goal) {
    localStorage.setItem('gym_goal_' + userId, String(Math.max(1, goal)));
  }

  window.GymData = {
    getCurrentUser: getCurrentUser, login: login, logout: logout, signup: signup,
    getWorkoutsByUser: getWorkoutsByUser, addWorkout: addWorkout, workoutExistsOnDate: workoutExistsOnDate,
    updatePayment: updatePayment, getUserById: getUserById, seedDemoUser: seedDemoUser,
    getMonthlyGoal: getMonthlyGoal, setMonthlyGoal: setMonthlyGoal
  };
})();
