/*
 * localStorage helpers (same key scheme as the original student.html).
 * assignments / messages / chats / history are namespaced per logged-in user.
 */
const PER_USER_KEYS = ["assignments", "messages", "chats", "history"];

const currentId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("currentUser") || "null");
    return u?.phone || u?.phoneNumber || u?.username;
  } catch {
    return undefined;
  }
};

const storageKey = (k) => {
  const id = currentId();
  return id && PER_USER_KEYS.includes(k) ? `${k}_${id}` : k;
};

export const read = (k, d) => {
  try {
    const v = localStorage.getItem(storageKey(k));
    return v === null ? d : JSON.parse(v) ?? d;
  } catch {
    return d;
  }
};

export const write = (k, v) => {
  localStorage.setItem(storageKey(k), JSON.stringify(v));
};

export const users = () => read("users", []);
export const currentUser = () => read("currentUser", null);

export const genUsername = (u) => {
  let b = String(u.username || "").toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (b.length < 3) b = String(u.fullName || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
  if (b.length < 3) b = "user" + String(u.phone || "").slice(-4);
  return b.slice(0, 12) || "user";
};
