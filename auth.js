export function initUsers() {
  if (!localStorage.getItem("users")) {
    const users = [
      { id: 1, name: "Ash", email: "ash@poke.com", role: "trainer" },
      { id: 2, name: "Misty", email: "misty@poke.com", role: "trainer" },
      { id: 3, name: "Oak", email: "oak@poke.com", role: "admin" },
    ];
    localStorage.setItem("users", JSON.stringify(users));
  }
}

export function login(email) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error("Usuario no encontrado");
  localStorage.setItem("currentUser", JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem("currentUser");
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

export function isAuthenticated() {
  return !!localStorage.getItem("currentUser");
}

export function getAllUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}
