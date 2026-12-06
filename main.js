const SUPABASE_URL = "https://ctkogpfnkhvljwgvwwyv.supabase.co";
const SUPABASE_KEY = "sb_publishable_9HU3JVzVP8-uXBohD-54FA_x46C2-Xw";
const SESSION_KEY = "pacientes.v1." + SUPABASE_URL;
const BUCKET = "pacientes-v1";
const DEMO_ID = "demostracion";
const ACCEPTED_IMAGES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const SURGERY = "foja";
const clinicalSections = [
    { id: "filiatorios", label: "Datos Filiatorios", searchable: true },
    { id: "historia", label: "Historia Clínica", images: true },
    { id: "diagnostico", label: "Diagnóstico", searchable: true },
    { id: SURGERY, label: "Foja Quirúrgica", children: [
        { id: "cirugia", label: "Cirugía", searchable: true },
        { id: "procedimiento", label: "Procedimiento", images: true },
        { id: "cirujanos", label: "Cirujanos", searchable: true }
    ] },
    { id: "evolucion", label: "Evolución/Complicaciones", searchable: true, images: true },
    { id: "anatomia", label: "Anatomía Patológica", searchable: true, images: true }
];
const sectionsById = Object.fromEntries(clinicalSections.flatMap(section =>
    [section, ...(section.children || [])]).map(section => [section.id, section]));
const profileDefaults = { name: "", specialty: "", hospital: "", theme: "system", accent: "blue", font: "system", avatar: false };
const dateFormat = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "America/Argentina/Cordoba" });
const monthFormat = new Intl.DateTimeFormat("es-AR", { month: "short", year: "2-digit", timeZone: "UTC" });
const alphabetical = new Intl.Collator("es-AR", { sensitivity: "base", numeric: true });
const mediaMobile = matchMedia("(max-width: 760px)");
const mediaDark = matchMedia("(prefers-color-scheme: dark)");
const $ = id => document.getElementById(id);

const icons = {
    user: '<circle cx="12" cy="8" r="3.3"/><path d="M4.5 20v-1.4a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5V20"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1m.5-15a3 3 0 0 1 0 6m2.5 3.4a4.8 4.8 0 0 1 3 4.6v1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    back: '<path d="M19 12H5m7-7-7 7 7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.4 4.4"/>',
    panel: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M9 5v14"/>',
    building: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8h1m4 0h1m-6 4h1m4 0h1m-5 8v-4h4v4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    chart: '<path d="M4 4v16h16M9 16v-4m5 4V8m5 8v-6"/>',
    folder: '<path d="M3 8V6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
    edit: '<path d="m14.5 5.5 4 4M4 20l4.7-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/>',
    transfer: '<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
    archive: '<rect x="3.5" y="4" width="17" height="4" rx="1"/><path d="M5 8v12h14V8m-9 4h4"/>',
    restore: '<path d="M4 11a8 8 0 1 1 1 6m-1-6V5m0 6h6m2-3v5l3 2"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/>',
    eyeOff: '<path d="m3 3 18 18M8 7a9 9 0 0 1 4-1c6 0 9.5 6 9.5 6a13 13 0 0 1-3.2 3.5M6.3 8.3A14 14 0 0 0 2.5 12s3.5 6 9.5 6a10 10 0 0 0 3.7-.7"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.35 0 2.1-.65 2.1-1.75 0-.63-.6-1.13-.6-1.85 0-.9.7-1.4 1.6-1.4H17c2.5 0 4-1.8 4-4.1A9 9 0 0 0 12 3Z"/><path d="M7.5 11h.1m2.3-3.6h.1m4.2-.2h.1m3.1 2.9h.1"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="8.5" cy="9" r="1.25"/><path d="m4 17 4-4 2 2 4.5-5 5.5 6"/>',
    clip: '<path d="M8 13.5 14.5 7a2.5 2.5 0 0 1 3.5 3.5l-8 8a4 4 0 0 1-5.7-5.7l8.4-8.4a5 5 0 0 1 7.1 7.1l-7.2 7.2"/>',
    trash: '<path d="M4 7h16m-11 0V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
    logout: '<path d="M10 4H5v16h5m4-12 4 4-4 4m4-4H9"/>'
};

function element(tag, className = "", content = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
}

function setIcon(node, key) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    for (const [name, value] of Object.entries({
        viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round",
        "aria-hidden": "true", focusable: "false"
    })) svg.setAttribute(name, value);
    // These paths are constants. Patient and profile data are assigned only as text.
    svg.innerHTML = icons[key];
    node.replaceChildren(svg);
}

function icon(key) {
    const node = element("span", "icon");
    node.setAttribute("aria-hidden", "true");
    setIcon(node, key);
    return node;
}

function iconButton(key, label, action) {
    const node = element("button", "icon-button");
    node.type = "button";
    node.setAttribute("aria-label", label);
    node.title = label;
    setIcon(node, key);
    node.addEventListener("click", action);
    return node;
}

function actionButton(label, key, action, className = "plain") {
    const node = element("button", className);
    node.type = "button";
    if (key) node.append(icon(key));
    node.append(label);
    node.addEventListener("click", action);
    return node;
}

class ApiError extends Error {
    constructor(message, status, code) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

function friendlyError(error) {
    if (error instanceof TypeError) return "No se pudo conectar con Supabase. Revisá tu conexión e intentá de nuevo.";
    const messages = {
        invalid_credentials: "El correo o la contraseña no coinciden.",
        email_not_confirmed: "Confirmá tu dirección desde el correo de registro.",
        email_address_not_authorized: "El envío de correos para esta dirección todavía no está habilitado.",
        email_address_invalid: "Revisá la dirección de correo electrónico.",
        over_email_send_rate_limit: "Se alcanzó el límite de envío de correos. Intentá más tarde.",
        over_request_rate_limit: "Hubo demasiados intentos. Esperá un momento.",
        same_password: "Elegí una contraseña distinta de la actual.",
        current_password_mismatch: "La contraseña actual no coincide.",
        weak_password: "Elegí una contraseña más segura.",
        user_already_exists: "Ya existe una cuenta con ese correo.",
        bad_jwt: "Tu sesión venció. Iniciá sesión de nuevo."
    };
    if (messages[error.code]) return messages[error.code];
    if (error.status === 401) return "Tu sesión venció o el acceso no está disponible.";
    if (error.status === 403 || error.code === "42501") return "Tu cuenta no tiene permiso para hacer ese cambio.";
    if (error.status === 429) return "Hubo demasiados intentos. Esperá un momento.";
    if (error.status >= 500) return "Supabase no pudo completar la operación. Intentá de nuevo.";
    if (error instanceof ApiError) return "No se pudo completar la operación. Revisá los datos e intentá de nuevo.";
    return error.message || "No se pudo completar la operación.";
}

class CloudConnection {
    session = null;
    refreshing = null;
    persistent = false;
    onSessionLost = () => {};

    readSaved(storage) {
        try {
            const saved = JSON.parse(window[storage].getItem(SESSION_KEY));
            if (saved && typeof saved.access_token === "string" && typeof saved.refresh_token === "string"
                && Number.isFinite(saved.expires_at)) return saved;
        } catch {
            // The browser can block access to storage.
        }
        return null;
    }

    store(session) {
        if (!session && this.persistent) {
            const saved = this.readSaved("localStorage");
            if (saved?.browserSession === this.session?.browserSession) {
                try { localStorage.removeItem(SESSION_KEY); } catch { /* storage unavailable */ }
            }
        }
        this.session = session;
        this.persistent = false;
        if (session && !session.recovery && window.isSecureContext && location.protocol !== "file:") {
            try {
                localStorage.setItem(SESSION_KEY, JSON.stringify(session));
                this.persistent = true;
            } catch { /* use this tab when persistent storage is unavailable */ }
        }
        try {
            if (session && !this.persistent) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
            else sessionStorage.removeItem(SESSION_KEY);
        } catch {
            // The current tab can still operate if browser storage is unavailable.
        }
    }

    syncSavedSession() {
        if (!this.persistent) return;
        const saved = this.readSaved("localStorage");
        if (!saved || saved.browserSession !== this.session?.browserSession) {
            this.store(null);
            this.onSessionLost();
        } else if (saved.refresh_token !== this.session.refresh_token) {
            this.session = saved;
        }
    }

    async request(path, { method = "GET", body, token, headers = {}, blob = false } = {}) {
        const binary = body instanceof Blob;
        const response = await fetch(SUPABASE_URL + path, {
            method, cache: "no-store", credentials: "omit", redirect: "error",
            headers: {
                apikey: SUPABASE_KEY,
                ...(token ? { Authorization: "Bearer " + token } : {}),
                ...(body !== undefined && !binary ? { "Content-Type": "application/json" } : {}),
                ...headers
            },
            body: body === undefined ? undefined : binary ? body : JSON.stringify(body)
        });
        if (blob && response.ok) return response.blob();
        const raw = await response.text();
        let result = null;
        try { if (raw) result = JSON.parse(raw); } catch { /* service returned no JSON */ }
        if (!response.ok) throw new ApiError("Supabase", response.status, result?.error_code || result?.code || result?.error);
        return result;
    }

    setTokens(data, recovery = false, browserSession = crypto.getRandomValues(new Uint32Array(4)).join("-")) {
        this.store({
            access_token: data.access_token, refresh_token: data.refresh_token,
            expires_at: Number(data.expires_at) || Math.floor(Date.now() / 1000) + (Number(data.expires_in) || 3600),
            recovery, browserSession
        });
    }

    async token() {
        this.syncSavedSession();
        const session = this.session;
        if (!session) throw new ApiError("Sesión requerida", 401);
        if (session.expires_at - Date.now() / 1000 > 45) return session.access_token;
        if (!this.refreshing) {
            const refresh = () => this.refreshSession(session.browserSession);
            const pending = this.persistent && navigator.locks
                ? navigator.locks.request(SESSION_KEY, refresh)
                : refresh();
            this.refreshing = pending.finally(() => { this.refreshing = null; });
        }
        return this.refreshing;
    }

    async refreshSession(browserSession) {
        this.syncSavedSession();
        const session = this.session;
        if (!session || session.browserSession !== browserSession) throw new ApiError("La sesión cambió", 401);
        if (session.expires_at - Date.now() / 1000 > 45) return session.access_token;
        let data;
        try {
            data = await this.request("/auth/v1/token?grant_type=refresh_token", {
                method: "POST", body: { refresh_token: session.refresh_token }
            });
        } catch (error) {
            this.syncSavedSession();
            if (this.session?.browserSession === browserSession && this.session !== session) return this.session.access_token;
            if (this.session === session && [400, 401, 403].includes(error.status)) this.store(null);
            throw error;
        }
        this.syncSavedSession();
        if (this.session?.browserSession !== browserSession) throw new ApiError("La sesión cambió", 401);
        if (this.session === session) this.setTokens(data, session.recovery, browserSession);
        return this.session.access_token;
    }

    async authed(path, options = {}) {
        const pending = this.token();
        const browserSession = this.session?.browserSession;
        const token = await pending;
        this.syncSavedSession();
        if (!this.session || this.session.browserSession !== browserSession) throw new ApiError("Sesión requerida", 401);
        return this.request(path, { ...options, token });
    }

    async restore() {
        const fragment = new URLSearchParams(location.hash.slice(1));
        if (fragment.has("access_token") || fragment.has("error") || fragment.has("error_code")) {
            history.replaceState(null, "", location.pathname + location.search);
            if (!fragment.has("access_token") || !fragment.has("refresh_token")) {
                throw new Error("El enlace de correo ya venció o no es válido. Pedí uno nuevo.");
            }
            const type = fragment.get("type");
            if (type !== "recovery") {
                // Use normal sign-in after verification. A link must not switch the active account.
                const message = type === "signup" || type === "email_change" ? "Iniciá sesión con tu correo confirmado." : "";
                return { message };
            }
            this.setTokens(Object.fromEntries(fragment), true);
        } else this.restoreSavedSession();
        if (!this.session) return {};
        try {
            const user = await this.authed("/auth/v1/user");
            if (!this.session) return {};
            return { user, recovery: this.session.recovery };
        } catch (error) {
            if ([400, 401, 403].includes(error.status)) this.store(null);
            throw error;
        }
    }

    restoreSavedSession() {
        const tab = this.readSaved("sessionStorage");
        const saved = tab?.recovery ? null : this.readSaved("localStorage");
        if (saved && !saved.recovery && saved.browserSession) {
            this.session = saved;
            this.persistent = true;
        } else if (tab) {
            // Migrate the v2 session on first load, including its original expiration.
            this.setTokens(tab, tab.recovery, tab.browserSession);
        }
    }

    baseLink() {
        if (!["https:", "http:"].includes(location.protocol)) {
            throw new Error("Esta copia se abrió como archivo. Elegí «Abrir Pacientes en línea» para registrar o recuperar una cuenta.");
        }
        return encodeURIComponent(location.origin + location.pathname.replace(/\/index\.html$/, "/"));
    }

    passwordSession(email, password) {
        return this.request("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
    }

    async login(email, password) {
        const result = await this.passwordSession(email, password);
        this.setTokens(result);
        return result.user;
    }

    async signup(email, password, name) {
        const result = await this.request("/auth/v1/signup?redirect_to=" + this.baseLink(), {
            method: "POST", body: { email, password, data: { full_name: name } }
        });
        if (!result?.access_token) return null;
        this.setTokens(result);
        return result.user;
    }

    requestReset(email) {
        return this.request("/auth/v1/recover?redirect_to=" + this.baseLink(), { method: "POST", body: { email } });
    }

    updateUser(values) {
        const redirect = values.email ? "?redirect_to=" + this.baseLink() : "";
        return this.authed("/auth/v1/user" + redirect, { method: "PUT", body: values });
    }

    async changePassword(user, currentPassword, newPassword) {
        this.syncSavedSession();
        const browserSession = this.session?.browserSession;
        if (!browserSession) throw new ApiError("Sesión requerida", 401);
        let verifiedSession;
        try {
            verifiedSession = await this.passwordSession(user.email, currentPassword);
        } catch (error) {
            if (error.code === "invalid_credentials") throw new Error("La contraseña actual no coincide.");
            throw error;
        }

        const token = verifiedSession.access_token;
        let updated = false;
        try {
            if (verifiedSession.user?.id !== user.id) throw new Error("La sesión cambió. Volvé a iniciar sesión.");
            await this.request("/auth/v1/user", {
                method: "PUT", token, body: { current_password: currentPassword, password: newPassword }
            });
            updated = true;
            this.syncSavedSession();
            if (this.session?.browserSession === browserSession) this.setTokens(verifiedSession, false, browserSession);
            else updated = false;
        } finally {
            if (!updated && token) {
                await this.request("/auth/v1/logout?scope=local", { method: "POST", token }).catch(() => {});
            }
        }
    }

    async logout() {
        this.syncSavedSession();
        const browserSession = this.session?.browserSession;
        try {
            if (this.session) await this.authed("/auth/v1/logout?scope=local", { method: "POST" });
        } finally {
            this.syncSavedSession();
            if (this.session?.browserSession === browserSession) this.store(null);
        }
    }

    table(table, query, method = "GET", body) {
        const params = new URLSearchParams(query);
        return this.authed("/rest/v1/" + table + "?" + params, {
            method, body, headers: method === "GET" ? {} : { Prefer: "return=representation,missing=default" }
        });
    }

    rpc(name, body) {
        return this.authed("/rest/v1/rpc/" + name, { method: "POST", body });
    }

    storage(path, options) {
        return this.authed("/storage/v1/" + path, options);
    }
}

const cloud = new CloudConnection();
cloud.onSessionLost = () => {
    if (state.user && !state.demo) showAuth("La sesión se cerró en este navegador.");
};
const encodedPath = path => path.split("/").map(encodeURIComponent).join("/");
const patientColumns = "id,first_name,last_name,created_at,archived_at,space";
const noteColumns = "section,body,revision,updated_at";
const profileColumns = Object.keys(profileDefaults).join(",");

const remoteRecords = {
    async profile(user) {
        const [profile] = await cloud.table("p1_profiles", { select: profileColumns, owner_id: "eq." + user.id });
        if (profile) return profile;
        const name = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.slice(0, 100) : "";
        try {
            const [created] = await cloud.table("p1_profiles", { select: profileColumns }, "POST", { name });
            return created;
        } catch (error) {
            if (error.code !== "23505") throw error;
            const [existing] = await cloud.table("p1_profiles", { select: profileColumns, owner_id: "eq." + user.id });
            if (!existing) throw error;
            return existing;
        }
    },
    async saveProfile(user, changes) {
        const [profile] = await cloud.table("p1_profiles", { select: profileColumns, owner_id: "eq." + user.id }, "PATCH", changes);
        if (!profile) throw new Error("No se encontró tu perfil. Volvé a iniciar sesión.");
        return profile;
    },
    async patients(space, archived = false) {
        const patients = [];
        const query = { select: patientColumns, space: "eq." + space, order: "id.asc", limit: "250", archived_at: archived ? "not.is.null" : "is.null" };
        let page;
        do {
            page = await cloud.table("p1_patients", query);
            patients.push(...page);
            if (page.length) query.id = "gt." + page.at(-1).id;
        } while (page.length === Number(query.limit));
        return patients.sort(comparePatients);
    },
    async createPatient(space, names) {
        const [patient] = await cloud.table("p1_patients", { select: patientColumns }, "POST", { ...names, space });
        return patient;
    },
    async savePatient(id, changes) {
        const [patient] = await cloud.table("p1_patients", { select: patientColumns, id: "eq." + id }, "PATCH", changes);
        if (!patient) throw new Error("La ficha ya no está disponible.");
        return patient;
    },
    async movePatient(id, from, to) {
        const [patient] = await cloud.table("p1_patients", {
            select: patientColumns, id: "eq." + id, space: "eq." + from
        }, "PATCH", { space: to });
        if (!patient) throw new Error("La ficha ya no está en ese espacio. Actualizá la lista e intentá de nuevo.");
        return patient;
    },
    notes(id) {
        return cloud.table("p1_notes", { select: noteColumns, patient_id: "eq." + id });
    },
    async saveNote(id, section, body, revision) {
        try {
            const rows = revision
                ? await cloud.table("p1_notes", {
                    select: noteColumns, patient_id: "eq." + id, section: "eq." + section, revision: "eq." + revision
                }, "PATCH", { body, revision: revision + 1, updated_at: new Date().toISOString() })
                : await cloud.table("p1_notes", { select: noteColumns }, "POST", { patient_id: id, section, body });
            if (rows[0]) return rows[0];
        } catch (error) {
            if (error.code !== "23505") throw error;
        }
        throw new Error("Esta sección cambió en otra pestaña o dispositivo. Copiá tu texto, cerrá este editor y volvé a abrir la ficha.");
    },
    search(space, phrase) {
        return cloud.rpc("p1_search", { in_space: space, query_text: phrase });
    },
    stats(space) {
        return cloud.rpc("p1_stats", { in_space: space });
    },
    async files(prefix) {
        const files = [];
        let page;
        do {
            page = await cloud.storage("object/list/" + BUCKET, {
                method: "POST", body: { prefix, limit: 100, offset: files.length, sortBy: { column: "name", order: "asc" } }
            });
            files.push(...page);
        } while (page.length === 100);
        return files.filter(file => file.id).map(file => ({
            path: prefix + "/" + file.name,
            name: file.name.replace(/^[a-f0-9-]{36}__/, "")
        }));
    },
    async download(path) {
        const blob = await cloud.storage("object/authenticated/" + BUCKET + "/" + encodedPath(path), { blob: true });
        if (!ACCEPTED_IMAGES.includes(blob.type)) throw new Error("Este archivo no se reconoce como una imagen compatible.");
        return blob;
    },
    upload(path, file, overwrite = false) {
        return cloud.storage("object/" + BUCKET + "/" + encodedPath(path), {
            method: "POST", body: file, headers: { "Content-Type": file.type, "Cache-Control": "no-store", "x-upsert": String(overwrite) }
        });
    },
    remove(path) {
        return cloud.storage("object/" + BUCKET + "/" + encodedPath(path), { method: "DELETE" });
    }
};

function comparePatients(left, right) {
    return alphabetical.compare(left.last_name, right.last_name) ||
        alphabetical.compare(left.first_name, right.first_name) || left.id.localeCompare(right.id);
}

function normalize(text) {
    return text.toLocaleLowerCase("es-AR").normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize("NFC");
}

function fullName(patient) { return patient.first_name + " " + patient.last_name; }
function listName(patient) { return patient.last_name + ", " + patient.first_name; }

function demoRecords() {
    const date = offset => {
        const now = new Date();
        return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 14, 15)).toISOString();
    };
    let profile = { ...profileDefaults, name: "Cuenta de demostración", specialty: "Consultorio de ejemplo" };
    const definitions = [
        ["Clara", "Acosta", "private", 0, [["filiatorios", "Paciente ficticia. Primera consulta en el consultorio."], ["diagnostico", "Diagnóstico ficticio A"], ["evolucion", "Se agregó una nota de seguimiento ficticia."]]],
        ["Ciro", "Beltrán", "private", 2, [["historia", "Ficha de ejemplo para probar las notas y los adjuntos."], ["cirugia", "Cirugía de demostración."], ["cirujanos", "Equipo ficticio de cirugía."]]],
        ["Elena", "Ferreyra", "private", 1, [["diagnostico", "Diagnóstico ficticio B"]]],
        ["Noelia", "Gómez", "private", 3, [["diagnostico", "diagnostico  ficticio A"]]],
        ["Mateo", "Suárez", "private", 1, []],
        ["Valentina", "Ibarra", "hospital", 1, [["diagnostico", "Registro ficticio del espacio hospitalario."]]]
    ];
    const patients = new Map();
    const notes = new Map();
    const files = new Map();
    definitions.forEach(([first_name, last_name, space, offset, entries], index) => {
        const id = "ejemplo-" + index;
        patients.set(id, { id, first_name, last_name, space, created_at: date(offset), archived_at: null });
        notes.set(id, new Map(entries.map(([section, body]) => [section, { section, body, revision: 1 }])));
    });
    const inSpace = (space, archived = false) => [...patients.values()]
        .filter(patient => patient.space === space && Boolean(patient.archived_at) === archived).sort(comparePatients);
    return {
        async profile() { return { ...profile }; },
        async saveProfile(user, changes) { profile = { ...profile, ...changes }; return { ...profile }; },
        async patients(space, archived) { return inSpace(space, archived); },
        async createPatient(space, names) {
            const id = crypto.randomUUID();
            const patient = { id, space, ...names, created_at: new Date().toISOString(), archived_at: null };
            patients.set(id, patient);
            notes.set(id, new Map());
            return patient;
        },
        async savePatient(id, changes) {
            const patient = { ...patients.get(id), ...changes };
            patients.set(id, patient);
            return patient;
        },
        async movePatient(id, from, to) {
            const patient = patients.get(id);
            if (!patient || patient.space !== from) throw new Error("La ficha ya no está en ese espacio.");
            const moved = { ...patient, space: to };
            patients.set(id, moved);
            return moved;
        },
        async notes(id) { return [...notes.get(id).values()]; },
        async saveNote(id, section, body, revision) {
            const note = { section, body, revision: (revision || 0) + 1, updated_at: new Date().toISOString() };
            notes.get(id).set(section, note);
            return note;
        },
        async search(space, phrase) {
            const query = normalize(phrase);
            const results = [];
            for (const patient of inSpace(space)) {
                const entry = { patient_id: patient.id, first_name: patient.first_name, last_name: patient.last_name };
                if ([fullName(patient), patient.last_name + " " + patient.first_name].some(name => normalize(name).includes(query))) {
                    results.push({ ...entry, section: "", excerpt: "" });
                }
                for (const [section, note] of notes.get(patient.id)) {
                    const index = normalize(note.body).indexOf(query);
                    if (!sectionsById[section].searchable || index < 0) continue;
                    const start = Math.max(0, index - 45);
                    const snippet = (start ? "…" : "") + note.body.slice(start, start + 160) + (note.body.length > start + 160 ? "…" : "");
                    results.push({ ...entry, section, excerpt: snippet });
                }
            }
            return results.slice(0, 101);
        },
        async stats(space) {
            const active = inSpace(space);
            const hasText = (patient, section) => Boolean(notes.get(patient.id).get(section)?.body.trim());
            const diagnoses = new Map();
            let diagnosis = 0;
            for (const patient of active) {
                const label = (notes.get(patient.id).get("diagnostico")?.body || "").replace(/\s+/gu, " ").trim();
                if (!label) continue;
                diagnosis += 1;
                const key = normalize(label);
                const group = diagnoses.get(key);
                if (group) group.count += 1;
                else diagnoses.set(key, { label, count: 1 });
            }
            return {
                total: active.length,
                diagnosis,
                diagnosis_groups: [...diagnoses.values()].sort((a, b) => b.count - a.count || alphabetical.compare(a.label, b.label)),
                surgery: active.filter(patient => ["cirugia", "procedimiento", "cirujanos"].some(section => hasText(patient, section))).length,
                evolution: active.filter(patient => hasText(patient, "evolucion")).length,
                months: [5, 4, 3, 2, 1, 0].map(offset => {
                    const month = date(offset).slice(0, 7);
                    return { month, count: active.filter(patient => patient.created_at.slice(0, 7) === month).length };
                })
            };
        },
        async files(prefix) {
            return [...files.keys()].filter(path => path.startsWith(prefix + "/")).map(path => ({
                path, name: path.split("/").at(-1).replace(/^[a-f0-9-]{36}__/, "")
            }));
        },
        async download(path) {
            if (!files.has(path)) throw new Error("El archivo ya no está disponible.");
            return files.get(path);
        },
        async upload(path, file) { files.set(path, file); },
        async remove(path) { files.delete(path); }
    };
}

const state = {
    records: remoteRecords, user: null, profile: profileDefaults, demo: false, epoch: 0,
    space: "private", patients: [], patient: null, notes: {}, nodes: new Set(), recordReady: false,
    avatarUrl: "", settings: "", view: "record", phrase: "", sidebarWidth: 285,
    sidebarCollapsed: false, mobileOpen: false
};
let listSequence = 0;
let recordSequence = 0;
let searchSequence = 0;
let statsSequence = 0;
let searchTimer;
let toastTimer;
let authMode = "login";
let dialogSubmit;
let dialogImage;
let avatarSequence = 0;

function notice(node, message = "", error = false) {
    node.textContent = message;
    node.hidden = !message;
    node.classList.toggle("error", error);
}

function toast(message, error = false) {
    notice($("toast"), message, error);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => notice($("toast")), error ? 5800 : 2900);
}

function applyAppearance() {
    const root = document.documentElement;
    const { theme, accent, font } = state.profile;
    root.dataset.theme = theme === "system" ? (mediaDark.matches ? "dark" : "light") : theme;
    root.dataset.accent = accent;
    root.dataset.font = font;
}

function presentPassword(visible) {
    const password = $("auth-password");
    const toggle = $("toggle-password");
    const label = visible ? "Ocultar contraseña" : "Mostrar contraseña";
    password.type = visible ? "text" : "password";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    setIcon(toggle, visible ? "eyeOff" : "eye");
}

function setAuthMode(mode) {
    authMode = mode;
    const [title, description, submit] = {
        login: ["Iniciá sesión", "Accedé a tu cuaderno clínico.", "Iniciar sesión"],
        register: ["Creá tu cuenta", "Usá tu correo para acceder desde tus dispositivos.", "Registrarse"],
        forgot: ["Recuperá tu cuenta", "Te enviaremos un enlace para elegir otra contraseña.", "Enviar enlace"],
        recovery: ["Cambiá tu contraseña", "Ingresá la contraseña nueva de tu cuenta.", "Guardar contraseña"]
    }[mode];
    const registering = mode === "register";
    const passwordNeeded = mode !== "forgot";
    const emailNeeded = mode !== "recovery";
    $("auth-title").textContent = title;
    $("auth-description").textContent = description;
    $("auth-submit").textContent = submit;
    $("auth-name-label").hidden = !registering;
    $("auth-name").required = registering;
    $("auth-name").disabled = !registering;
    $("auth-email-label").hidden = !emailNeeded;
    $("auth-email").required = emailNeeded;
    $("auth-email").disabled = !emailNeeded;
    $("auth-password-label").hidden = !passwordNeeded;
    $("auth-password").required = passwordNeeded;
    $("auth-password").disabled = !passwordNeeded;
    $("auth-password").minLength = mode === "login" ? 0 : 10;
    $("auth-password").autocomplete = mode === "login" ? "current-password" : "new-password";
    $("auth-password").value = "";
    $("auth-switch").textContent = mode === "login" ? "Registrarse" : "Iniciar sesión";
    $("auth-reset").hidden = mode !== "login";
    $("demo-start").hidden = mode === "recovery";
    presentPassword(false);
    notice($("auth-message"));
}

function showAuth(message = "", error = false) {
    state.epoch += 1;
    state.user = null;
    state.demo = false;
    state.settings = "";
    state.patient = null;
    state.patients = [];
    state.notes = {};
    state.nodes.clear();
    state.phrase = "";
    state.profile = profileDefaults;
    state.records = remoteRecords;
    if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
    state.avatarUrl = "";
    if ($("app-dialog").open) $("app-dialog").close();
    $("workspace").hidden = true;
    $("settings").hidden = true;
    $("auth").hidden = false;
    for (const id of ["patient-list", "patient-content", "search-content", "stats-content", "settings-content"]) $(id).replaceChildren();
    $("global-search").value = "";
    $("auth-form").reset();
    setAuthMode("login");
    applyAppearance();
    notice($("auth-message"), message, error);
}

function handleAccessError(error) {
    if (state.user && !state.demo && !cloud.session) {
        showAuth("Tu sesión venció. Iniciá sesión de nuevo.", true);
        return true;
    }
    return false;
}

async function signIn(user, demo = false) {
    const scope = ++state.epoch;
    const browserSession = cloud.session?.browserSession;
    const records = demo ? demoRecords() : remoteRecords;
    const profile = await records.profile(user);
    cloud.syncSavedSession();
    if (scope !== state.epoch) return;
    if (!demo && cloud.session?.browserSession !== browserSession) throw new ApiError("La sesión cambió", 401);
    Object.assign(state, {
        user, demo, records, profile, space: "private", view: "record", patient: null, notes: {},
        patients: [], nodes: new Set(), phrase: "", settings: "", mobileOpen: false
    });
    applyAppearance();
    setSpaceMenu(false);
    renderSpace();
    renderSidebarMode();
    renderAvatars();
    renderMode();
    $("demo-banner").hidden = !demo;
    $("auth-form").reset();
    $("auth").hidden = true;
    $("settings").hidden = true;
    $("workspace").hidden = false;
    refreshAvatar();
    await loadPatients({ sample: demo });
}

async function submitAuth(event) {
    event.preventDefault();
    const button = $("auth-submit");
    const mode = authMode;
    const email = $("auth-email").value.trim();
    const password = $("auth-password").value;
    button.disabled = true;
    $("auth-switch").disabled = true;
    $("auth-reset").disabled = true;
    $("demo-start").disabled = true;
    notice($("auth-message"));
    try {
        if (mode === "register") {
            const name = $("auth-name").value.trim();
            if (!name) throw new Error("Ingresá tu nombre y apellido.");
            const user = await cloud.signup(email, password, name);
            if (user) await signIn(user);
            else {
                setAuthMode("login");
                notice($("auth-message"), "Revisá tu correo y confirmá la cuenta. Después vas a poder iniciar sesión.");
            }
        } else if (mode === "forgot") {
            await cloud.requestReset(email);
            setAuthMode("login");
            notice($("auth-message"), "Si el correo corresponde a una cuenta, vas a recibir un enlace para recuperar el acceso.");
        } else if (mode === "recovery") {
            await cloud.updateUser({ password });
            await cloud.logout().catch(() => {});
            showAuth("Guardaste la contraseña. Iniciá sesión con la nueva.");
        } else {
            await signIn(await cloud.login(email, password));
        }
    } catch (error) {
        notice($("auth-message"), friendlyError(error), true);
    } finally {
        button.disabled = false;
        $("auth-switch").disabled = false;
        $("auth-reset").disabled = false;
        $("demo-start").disabled = false;
    }
}

async function bootstrap() {
    for (const node of document.querySelectorAll("[data-icon]")) setIcon(node, node.dataset.icon);
    $("online-link").hidden = location.protocol !== "file:";
    applyAppearance();
    wireEvents();
    for (const id of ["auth-submit", "auth-switch", "auth-reset", "demo-start"]) $(id).disabled = true;
    try {
        const { user, recovery, message } = await cloud.restore();
        if (recovery) {
            setAuthMode("recovery");
            $("auth-password").focus();
        } else if (user) {
            await signIn(user);
        } else if (message) {
            notice($("auth-message"), message);
        }
    } catch (error) {
        notice($("auth-message"), friendlyError(error), true);
    } finally {
        for (const id of ["auth-submit", "auth-switch", "auth-reset", "demo-start"]) $(id).disabled = false;
    }
}

function setSpaceMenu(open) {
    $("space-menu").hidden = !open;
    $("space-menu-button").setAttribute("aria-expanded", String(open));
}

function spaceName(space = state.space) {
    return space === "hospital" ? state.profile.hospital || "Hospital" : "Privado";
}

function renderSpace() {
    $("current-space").textContent = spaceName();
    $("space-menu-button").title = "Cambiar de espacio · " + spaceName();
    $("hospital-option").textContent = spaceName("hospital");
    for (const button of $("space-menu").querySelectorAll("[data-space]")) {
        button.setAttribute("aria-current", String(button.dataset.space === state.space));
    }
}

function enterSpace(space) {
    setSpaceMenu(false);
    if (space === state.space) return;
    if (space === "hospital" && !state.profile.hospital) {
        editHospital(() => enterSpace("hospital"));
        return;
    }
    state.space = space;
    state.patient = null;
    state.notes = {};
    state.nodes.clear();
    state.mobileOpen = false;
    recordSequence += 1;
    renderSpace();
    renderSidebarMode();
    renderPatient();
    loadPatients();
    if (state.phrase) setSearch($("global-search").value);
    if (state.view === "stats") loadStats();
}

function renderMode() {
    $("work-area").hidden = Boolean(state.phrase);
    $("search-content").hidden = !state.phrase;
    $("search-clear").hidden = !$("global-search").value;
    $("patient-content").hidden = state.view !== "record";
    $("stats-content").hidden = state.view !== "stats";
    $("stats-button").setAttribute("aria-pressed", String(state.view === "stats"));
}

function renderSidebarMode() {
    const work = $("work-area");
    const isMobile = mediaMobile.matches;
    const width = Math.min(state.sidebarWidth, sidebarLimit());
    work.style.setProperty("--sidebar-width", width + "px");
    work.classList.toggle("sidebar-collapsed", state.sidebarCollapsed && !isMobile);
    work.classList.toggle("mobile-open", state.mobileOpen && isMobile);
    $("drawer-backdrop").hidden = !(state.mobileOpen && isMobile);
    $("sidebar-open").setAttribute("aria-expanded", String(isMobile ? state.mobileOpen : !state.sidebarCollapsed));
    $("sidebar-open").setAttribute("aria-controls", "patients-sidebar");
    $("sidebar-grip").setAttribute("aria-valuemax", String(sidebarLimit()));
    $("sidebar-grip").setAttribute("aria-valuenow", String(state.sidebarCollapsed ? 0 : width));
    work.querySelector(".main-column").inert = state.mobileOpen && isMobile;
}

function sidebarLimit() { return Math.max(205, Math.min(440, Math.round(innerWidth * 0.44))); }

function openSidebar() {
    if (mediaMobile.matches) state.mobileOpen = true;
    else state.sidebarCollapsed = false;
    renderSidebarMode();
    $("sidebar-close").focus();
}

function closeSidebar(focus = false) {
    if (mediaMobile.matches) state.mobileOpen = false;
    else state.sidebarCollapsed = true;
    renderSidebarMode();
    if (focus) $("sidebar-open").focus();
}

function wireSidebar() {
    const grip = $("sidebar-grip");
    grip.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        event.preventDefault();
        grip.setPointerCapture(event.pointerId);
        $("work-area").classList.add("resizing");
    });
    grip.addEventListener("pointermove", event => {
        if (!grip.hasPointerCapture(event.pointerId)) return;
        const width = event.clientX - $("work-area").getBoundingClientRect().left;
        state.sidebarCollapsed = width < 145;
        if (!state.sidebarCollapsed) state.sidebarWidth = Math.min(sidebarLimit(), Math.max(205, width));
        renderSidebarMode();
    });
    grip.addEventListener("lostpointercapture", () => $("work-area").classList.remove("resizing"));
    grip.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const width = Math.min(state.sidebarWidth, sidebarLimit());
        if (event.key === "Home" || (event.key === "ArrowLeft" && width <= 205)) {
            state.sidebarCollapsed = true;
        } else {
            state.sidebarWidth = event.key === "End" ? sidebarLimit() : state.sidebarCollapsed ? 205 :
                Math.min(sidebarLimit(), Math.max(205, width + (event.key === "ArrowRight" ? 20 : -20)));
            state.sidebarCollapsed = false;
        }
        renderSidebarMode();
    });
}

function initialLetters(patient) {
    return [...(patient.first_name || "?")][0].toUpperCase() + [...(patient.last_name || "?")][0].toUpperCase();
}

function initials(patient) {
    const node = element("span", "initials", initialLetters(patient));
    node.setAttribute("aria-hidden", "true");
    return node;
}

function renderPatientList(loading = "") {
    const list = $("patient-list");
    const previousScroll = list.scrollTop;
    $("patient-count").textContent = loading ? "" : String(state.patients.length);
    $("new-patient").disabled = Boolean(loading);
    list.replaceChildren();
    if (loading || !state.patients.length) {
        list.append(element("p", "list-hint", loading || "Sin pacientes registrados"));
        return;
    }
    let group;
    let letter;
    for (const patient of state.patients) {
        const current = [...normalize(patient.last_name)][0]?.toUpperCase() || "#";
        if (letter !== current) {
            letter = current;
            group = element("div", "patient-group");
            group.append(element("div", "patient-letter", letter));
            list.append(group);
        }
        const button = element("button", "patient-item");
        button.type = "button";
        if (state.patient?.id === patient.id) button.setAttribute("aria-current", "true");
        button.append(initials(patient), element("span", "", listName(patient)));
        button.addEventListener("click", () => selectPatient(patient, "", true));
        group.append(button);
    }
    list.scrollTop = previousScroll;
}

async function loadPatients({ sample = false } = {}) {
    const sequence = ++listSequence;
    const epoch = state.epoch;
    const space = state.space;
    state.patients = [];
    renderPatientList("Cargando pacientes…");
    if (!state.patient && state.view === "record") renderPatient("loading");
    try {
        const patients = await state.records.patients(space);
        if (sequence !== listSequence || epoch !== state.epoch) return;
        state.patients = patients;
        renderPatientList();
        if (sample && patients.length) await selectPatient(patients[0], "filiatorios");
        else if (!state.patient && state.view === "record") renderPatient();
    } catch (error) {
        if (sequence !== listSequence || epoch !== state.epoch || handleAccessError(error)) return;
        renderPatientList("No se pudo cargar la lista.");
        if (state.view === "record" && !state.patient) renderPatient("error");
        else toast(friendlyError(error), true);
    }
}

function emptyState(title, description, symbol, action) {
    const box = element("div", "empty-state");
    const symbolBox = element("div", "empty-icon");
    symbolBox.append(icon(symbol));
    box.append(symbolBox, element("h1", "", title));
    if (description) box.append(element("p", "", description));
    if (action) box.append(action);
    return box;
}

function clinicalInner(host) {
    const node = element("div", "clinical-inner");
    host.replaceChildren(node);
    return node;
}

function renderPatient(status = "") {
    const content = $("patient-content");
    const scroll = content.scrollTop;
    const inner = clinicalInner(content);
    if (!state.patient) {
        const hasPatients = state.patients.length > 0;
        const pick = mediaMobile.matches || state.sidebarCollapsed ? actionButton("Abrir lista", "panel", openSidebar) : null;
        if (status === "loading") inner.append(emptyState("Cargando pacientes…", "", "users"));
        else if (status === "error") inner.append(emptyState("No se pudo cargar la lista", "Podés volver a intentar.", "users", actionButton("Reintentar", "", () => loadPatients(), "primary")));
        else if (hasPatients) inner.append(emptyState("Elegí un paciente", "Seleccioná una ficha para consultar o editar sus notas.", "users", pick));
        else inner.append(emptyState("Todavía no hay pacientes", "Creá la primera ficha de este espacio.", "users", actionButton("Nuevo paciente", "plus", () => editPatient(), "primary")));
        return;
    }
    const patient = state.patient;
    const header = element("header", "record-head");
    const identity = element("div", "record-identity");
    const names = element("div");
    const heading = element("h1", "", fullName(patient));
    heading.tabIndex = -1;
    names.append(heading, element("p", "", "Ficha creada el " + dateFormat.format(new Date(patient.created_at))));
    identity.append(initials(patient), names);
    const actions = element("div", "record-actions");
    actions.append(
        iconButton("edit", "Editar nombre y apellido", () => editPatient(patient)),
        iconButton("transfer", "Cambiar de espacio", () => changePatientSpace(patient)),
        iconButton("archive", "Archivar ficha", () => changeArchive(patient, true))
    );
    header.append(identity, actions);
    inner.append(header);
    if (!state.recordReady) {
        const notice = element("p", "list-hint", status === "error" ? "No se pudieron cargar las notas." : "Cargando ficha…");
        inner.append(notice);
        if (status === "error") inner.append(actionButton("Volver a cargar ficha", "", () => selectPatient(patient)));
        return;
    }
    const tree = element("div", "record-tree");
    for (const section of clinicalSections) tree.append(renderSection(section, patient));
    inner.append(tree);
    content.scrollTop = scroll;
}

async function selectPatient(patient, section = "", focus = false) {
    const sequence = ++recordSequence;
    const epoch = state.epoch;
    state.patient = patient;
    state.recordReady = false;
    state.notes = {};
    state.nodes = new Set(section ? [section] : []);
    if (clinicalSections.find(entry => entry.id === SURGERY).children.some(child => child.id === section)) state.nodes.add(SURGERY);
    state.view = "record";
    state.mobileOpen = false;
    renderMode();
    renderSidebarMode();
    renderPatientList();
    $("patient-content").scrollTop = 0;
    renderPatient();
    try {
        const notes = await state.records.notes(patient.id);
        if (sequence !== recordSequence || epoch !== state.epoch) return;
        state.notes = Object.fromEntries(notes.map(note => [note.section, note]));
        state.recordReady = true;
        renderPatient();
        if (focus || section) {
            const target = section ? $("toggle-" + section) : $("patient-content").querySelector("h1");
            target?.focus({ preventScroll: true });
            if (section) target?.scrollIntoView({ block: "nearest" });
        }
    } catch (error) {
        if (sequence !== recordSequence || epoch !== state.epoch || handleAccessError(error)) return;
        renderPatient("error");
    }
}

function renderSection(section, patient) {
    const node = element("section", "tree-node");
    const row = element("div", "tree-row");
    const toggle = actionButton(section.label, "right", () => expand(body.hidden), "tree-toggle");
    toggle.id = "toggle-" + section.id;
    toggle.insertBefore(icon(section.children ? "folder" : "file"), toggle.lastChild);
    const body = element("div", section.children ? "tree-children" : "tree-body");
    body.id = "section-" + section.id;
    toggle.setAttribute("aria-controls", body.id);
    let attachmentList;
    if (section.children) {
        for (const child of section.children) body.append(renderSection(child, patient));
    } else {
        row.append(iconButton("edit", "Editar " + section.label, () => editNote(patient, section)));
        body.append(element("div", "note-text", state.notes[section.id]?.body || ""));
        if (section.images) {
            const attached = element("div", "attachments");
            const actions = element("div", "attachments-heading");
            actions.append(element("span", "", "Adjuntos"), iconButton("clip", "Adjuntar imagen a " + section.label, () => uploadImages(patient, section, attachmentList)));
            attachmentList = element("div", "attachment-list");
            attached.append(actions, attachmentList);
            body.append(attached);
        }
    }
    function expand(open) {
        body.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        if (open) {
            state.nodes.add(section.id);
            if (attachmentList) loadAttachments(patient, section, attachmentList);
        } else state.nodes.delete(section.id);
    }
    row.prepend(toggle);
    node.append(row, body);
    expand(state.nodes.has(section.id));
    return node;
}

function field(label, control, options = {}) {
    const wrapper = element("label", "", label);
    for (const [name, value] of Object.entries(options)) control[name] = value;
    wrapper.append(control);
    return wrapper;
}

function textField(label, name, value = "", options = {}) {
    return field(label, element("input"), { name, value, maxLength: 100, ...options });
}

function openDialog({ title, body, submit, submitLabel = "Guardar", danger = false }) {
    const dialog = $("app-dialog");
    if (dialog.open) return false;
    dialogSubmit = submit;
    $("dialog-title").textContent = title;
    $("dialog-body").replaceChildren(...body);
    notice($("dialog-error"));
    $("dialog-actions").hidden = !submit;
    $("dialog-submit").textContent = submitLabel;
    $("dialog-submit").classList.toggle("danger", danger);
    dialog.showModal();
    return true;
}

function setDialogBusy(busy) {
    for (const id of ["dialog-submit", "dialog-cancel", "dialog-close"]) $(id).disabled = busy;
    $("dialog-body").inert = busy;
    $("dialog-form").setAttribute("aria-busy", String(busy));
}

async function submitDialog(event) {
    event.preventDefault();
    if (!dialogSubmit || $("dialog-submit").disabled) return;
    const work = dialogSubmit;
    setDialogBusy(true);
    notice($("dialog-error"));
    try {
        const afterClose = await work(new FormData(event.currentTarget));
        $("app-dialog").close();
        if (typeof afterClose === "function") afterClose();
    } catch (error) {
        if (!handleAccessError(error)) notice($("dialog-error"), friendlyError(error), true);
    } finally {
        setDialogBusy(false);
    }
}

function editPatient(patient = null) {
    const space = state.space;
    const update = Boolean(patient);
    openDialog({
        title: update ? "Editar paciente" : "Nuevo paciente",
        body: [
            textField("Nombre", "first_name", patient?.first_name, { required: true, autocomplete: "off" }),
            textField("Apellido", "last_name", patient?.last_name, { required: true, autocomplete: "off" })
        ],
        submitLabel: update ? "Guardar" : "Crear ficha",
        submit: async fields => {
            const first_name = String(fields.get("first_name")).trim();
            const last_name = String(fields.get("last_name")).trim();
            if (!first_name || !last_name) throw new Error("Ingresá nombre y apellido.");
            const names = { first_name, last_name };
            const saved = update ? await state.records.savePatient(patient.id, names) : await state.records.createPatient(space, names);
            return () => {
                state.patients = [...state.patients.filter(row => row.id !== saved.id), saved].sort(comparePatients);
                if (update) {
                    state.patient = saved;
                    renderPatientList();
                    renderPatient();
                } else {
                    selectPatient(saved, "", true);
                }
                if (state.view === "stats") loadStats();
                toast(update ? "Datos actualizados." : "Ficha creada.");
            };
        }
    });
}

function editNote(patient, section) {
    const note = state.notes[section.id];
    const textarea = field("Texto", element("textarea"), {
        name: "body", value: note?.body || "", maxLength: 30000, spellcheck: false,
        autocomplete: "off", autocapitalize: "sentences"
    });
    openDialog({
        title: "Editar " + section.label,
        body: [textarea],
        submit: async fields => {
            const body = String(fields.get("body")).trim();
            const saved = await state.records.saveNote(patient.id, section.id, body, note?.revision);
            return () => {
                state.notes[section.id] = saved;
                state.nodes.add(section.id);
                renderPatient();
                $("toggle-" + section.id)?.focus({ preventScroll: true });
                toast("Cambios guardados.");
            };
        }
    });
}

function changePatientSpace(patient) {
    const from = patient.space;
    const to = from === "private" ? "hospital" : "private";
    const fromLabel = spaceName(from);
    const toLabel = spaceName(to);
    openDialog({
        title: "Cambiar de espacio",
        body: [
            element("p", "", "La ficha de " + fullName(patient) + " pasará de " + fromLabel + " a " + toLabel + "."),
            element("p", "", patient.archived_at
                ? "Seguirá archivada y conservará sus notas y adjuntos."
                : "Se moverá la ficha completa, con sus notas y adjuntos. No se creará una copia.")
        ],
        submitLabel: "Mover a " + toLabel,
        submit: async () => {
            const epoch = state.epoch;
            await state.records.movePatient(patient.id, from, to);
            return () => {
                if (state.epoch !== epoch) return;
                if (state.patient?.id === patient.id) {
                    state.patient = null;
                    state.recordReady = false;
                    state.notes = {};
                    state.nodes.clear();
                    recordSequence += 1;
                }
                if (state.space === from) state.patients = state.patients.filter(row => row.id !== patient.id);
                if (state.settings === "spaces") renderSettings();
                if (state.view === "stats") loadStats();
                if (state.phrase) setSearch($("global-search").value);
                loadPatients();
                toast("Ficha movida a " + toLabel + ".");
            };
        }
    });
}

function changeArchive(patient, archive) {
    openDialog({
        title: archive ? "Archivar ficha" : "Restaurar ficha",
        body: [element("p", "", archive
            ? fullName(patient) + " quedará en el archivo de este espacio. Podés restaurar la ficha desde Configuración → Espacios."
            : "La ficha de " + fullName(patient) + " volverá a la lista del espacio.")],
        submitLabel: archive ? "Archivar" : "Restaurar",
        submit: async () => {
            await state.records.savePatient(patient.id, { archived_at: archive ? new Date().toISOString() : null });
            return () => {
                toast(archive ? "Ficha archivada." : "Ficha restaurada.");
                if (state.patient?.id === patient.id) {
                    state.patient = null;
                    state.notes = {};
                    recordSequence += 1;
                }
                loadPatients();
                if (state.settings === "spaces") renderSettings();
                if (state.view === "stats") loadStats();
            };
        }
    });
}

function attachmentPrefix(patient, section) { return state.user.id + "/" + patient.id + "/" + section.id; }

async function loadAttachments(patient, section, container) {
    const request = Number(container.dataset.request || "0") + 1;
    container.dataset.request = String(request);
    container.replaceChildren(element("span", "list-hint", "Cargando adjuntos…"));
    const epoch = state.epoch;
    try {
        const files = await state.records.files(attachmentPrefix(patient, section));
        if (epoch !== state.epoch || Number(container.dataset.request) !== request || !container.isConnected) return;
        container.replaceChildren();
        if (!files.length) container.append(element("span", "list-hint", "Sin imágenes adjuntas."));
        for (const file of files) {
            const tile = element("div", "attachment-tile");
            const preview = actionButton("", "image", () => viewAttachment(file));
            preview.append(element("span", "", file.name));
            preview.title = file.name;
            tile.append(preview, iconButton("trash", "Eliminar adjunto " + file.name, () => removeAttachment(patient, section, file, container)));
            container.append(tile);
        }
    } catch (error) {
        if (epoch !== state.epoch || Number(container.dataset.request) !== request || !container.isConnected || handleAccessError(error)) return;
        container.replaceChildren(element("p", "inline-error", friendlyError(error)), actionButton("Reintentar", "", () => loadAttachments(patient, section, container)));
    }
}

function imageField({ multiple = false } = {}) {
    return field(multiple ? "Imágenes" : "Imagen", element("input"), {
        type: "file", name: "images", accept: ACCEPTED_IMAGES.join(","), multiple, required: true
    });
}

function checkImages(files) {
    if (!files.length || files.some(file => !file.size || !ACCEPTED_IMAGES.includes(file.type))) {
        throw new Error("Elegí imágenes JPG, PNG o WebP.");
    }
    if (files.some(file => file.size > MAX_IMAGE_BYTES)) throw new Error("Cada imagen puede pesar hasta 10 MB.");
}

function attachmentName(name) {
    return name.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100) || "imagen";
}

function uploadImages(patient, section, list) {
    const prefix = attachmentPrefix(patient, section);
    const done = new Set();
    const input = imageField({ multiple: true });
    input.addEventListener("change", () => done.clear());
    openDialog({
        title: "Adjuntar imágenes",
        body: [element("p", "", section.label + " · JPG, PNG o WebP · Hasta 10 MB por imagen."), input],
        submitLabel: "Subir",
        submit: async fields => {
            const files = fields.getAll("images");
            checkImages(files);
            for (const [index, file] of files.entries()) {
                if (done.has(index)) continue;
                try {
                    await state.records.upload(prefix + "/" + crypto.randomUUID() + "__" + attachmentName(file.name), file);
                    done.add(index);
                } catch (error) {
                    loadAttachments(patient, section, list);
                    if (done.size && (state.demo || cloud.session)) {
                        throw new Error("Se guardaron " + done.size + " de " + files.length + " imágenes. " + friendlyError(error));
                    }
                    throw error;
                }
            }
            return () => {
                loadAttachments(patient, section, list);
                toast(files.length === 1 ? "Imagen adjuntada." : "Imágenes adjuntadas.");
            };
        }
    });
}

async function viewAttachment(file) {
    const loading = element("p", "", "Cargando imagen…");
    if (!openDialog({ title: file.name, body: [loading] })) return;
    try {
        const blob = await state.records.download(file.path);
        if (!loading.isConnected || !$("app-dialog").open) return;
        dialogImage = URL.createObjectURL(blob);
        const image = element("img", "attachment-preview");
        image.src = dialogImage;
        image.alt = file.name;
        image.addEventListener("error", () => image.replaceWith(element("p", "", "No se pudo mostrar esta imagen.")), { once: true });
        loading.replaceWith(image);
    } catch (error) {
        if (!loading.isConnected || !$("app-dialog").open || handleAccessError(error)) return;
        loading.textContent = friendlyError(error);
    }
}

function removeAttachment(patient, section, file, list) {
    openDialog({
        title: "Eliminar adjunto",
        body: [element("p", "", "¿Querés eliminar la imagen «" + file.name + "» de esta ficha?")],
        submitLabel: "Eliminar",
        danger: true,
        submit: async () => {
            await state.records.remove(file.path);
            return () => {
                loadAttachments(patient, section, list);
                toast("Adjunto eliminado.");
            };
        }
    });
}

function setSearch(text) {
    clearTimeout(searchTimer);
    const sequence = ++searchSequence;
    const phrase = text.trim();
    state.phrase = phrase;
    renderMode();
    if (!phrase) {
        $("search-content").replaceChildren();
        return;
    }
    if (state.mobileOpen) closeSidebar();
    const inner = clinicalInner($("search-content"));
    inner.append(element("h1", "clinical-title", "Resultados de búsqueda"), element("p", "clinical-intro", "Buscando en " + spaceName() + "…"));
    searchTimer = setTimeout(() => findResults(sequence, phrase), 200);
}

async function findResults(sequence, phrase) {
    const epoch = state.epoch;
    const space = state.space;
    try {
        const results = await state.records.search(space, phrase);
        if (sequence !== searchSequence || epoch !== state.epoch) return;
        renderSearchResults(results);
    } catch (error) {
        if (sequence !== searchSequence || epoch !== state.epoch || handleAccessError(error)) return;
        const inner = clinicalInner($("search-content"));
        inner.append(emptyState("La búsqueda no se pudo completar", friendlyError(error), "search", actionButton("Reintentar", "", () => setSearch(phrase), "primary")));
    }
}

function clearSearch() {
    $("global-search").value = "";
    setSearch("");
}

function renderSearchResults(results) {
    const inner = clinicalInner($("search-content"));
    if (!results.length) {
        inner.append(emptyState("Sin coincidencias", "No se encontró «" + state.phrase + "» en " + spaceName() + ".", "search"));
        return;
    }
    const limited = results.length > 100;
    const count = limited ? "Primeras 100 coincidencias" : results.length + (results.length === 1 ? " coincidencia" : " coincidencias");
    inner.append(element("h1", "clinical-title", "Resultados de búsqueda"), element("p", "clinical-intro", count + " en " + spaceName()));
    const list = element("div", "search-results");
    for (const hit of results.slice(0, 100)) {
        const patient = state.patients.find(row => row.id === hit.patient_id);
        const button = element("button", "search-hit");
        button.type = "button";
        const body = element("span", "hit-body");
        body.append(element("strong", "", fullName(hit)), element("span", "hit-section", sectionsById[hit.section]?.label || "Nombre del paciente"));
        if (hit.excerpt) body.append(element("span", "hit-excerpt", hit.excerpt));
        button.append(initials(hit), body, icon("right"));
        button.addEventListener("click", async () => {
            if (patient) {
                clearSearch();
                selectPatient(patient, hit.section, true);
                return;
            }
            const epoch = state.epoch;
            const sequence = searchSequence;
            button.disabled = true;
            try {
                const patients = await state.records.patients(state.space);
                if (epoch !== state.epoch || sequence !== searchSequence) return;
                const current = patients.find(row => row.id === hit.patient_id);
                if (!current) throw new Error("La ficha ya no está en la lista de pacientes activos.");
                state.patients = patients;
                clearSearch();
                selectPatient(current, hit.section, true);
            } catch (error) {
                if (epoch === state.epoch && sequence === searchSequence && !handleAccessError(error)) toast(friendlyError(error), true);
            } finally {
                button.disabled = false;
            }
        });
        list.append(button);
    }
    inner.append(list);
}

function toggleStats() {
    const showing = state.view === "stats";
    if (state.phrase) clearSearch();
    state.view = showing ? "record" : "stats";
    state.mobileOpen = false;
    renderMode();
    renderSidebarMode();
    if (state.view === "stats") loadStats();
    else renderPatient();
}

async function loadStats() {
    const sequence = ++statsSequence;
    const epoch = state.epoch;
    const inner = clinicalInner($("stats-content"));
    inner.append(element("h1", "clinical-title", "Estadísticas"), element("p", "clinical-intro", "Cargando datos de " + spaceName() + "…"));
    try {
        const stats = await state.records.stats(state.space);
        if (sequence !== statsSequence || epoch !== state.epoch) return;
        renderStats(stats);
    } catch (error) {
        if (sequence !== statsSequence || epoch !== state.epoch || handleAccessError(error)) return;
        inner.replaceChildren(emptyState("No se pudieron cargar las estadísticas", friendlyError(error), "chart", actionButton("Reintentar", "", loadStats, "primary")));
    }
}

function renderStats(stats) {
    const inner = clinicalInner($("stats-content"));
    inner.append(element("h1", "clinical-title", "Estadísticas"), element("p", "clinical-intro", spaceName() + " · Pacientes activos"));
    const cards = element("div", "stats-cards");
    for (const [value, label, symbol] of [
        [stats.total, "Pacientes", "users"], [stats.diagnosis, "Con diagnóstico escrito", "file"],
        [stats.surgery, "Con notas quirúrgicas", "folder"], [stats.evolution, "Con evolución escrita", "chart"]
    ]) {
        const card = element("article", "stat-card");
        card.append(icon(symbol), element("strong", "", String(value)), element("p", "", label));
        cards.append(card);
    }
    const chart = element("div", "chart-panel");
    chart.append(element("h2", "", "Fichas creadas por mes"));
    const max = Math.max(1, ...stats.months.map(entry => entry.count));
    for (const entry of stats.months) {
        const label = monthFormat.format(new Date(entry.month + "-01T00:00:00Z"));
        const row = element("div", "month-row");
        const bar = element("meter");
        bar.max = max;
        bar.value = entry.count;
        bar.setAttribute("aria-label", label);
        row.append(element("span", "", label), bar, element("strong", "", String(entry.count)));
        chart.append(row);
    }
    inner.append(cards, renderDiagnosisCounts(stats.diagnosis_groups ?? []), chart);
}

function renderDiagnosisCounts(groups) {
    const panel = element("section", "chart-panel diagnosis-panel");
    const title = element("h2", "", "Pacientes por diagnóstico");
    title.id = "diagnosis-count-title";
    panel.setAttribute("aria-labelledby", title.id);
    panel.append(title);
    if (!groups.length) {
        panel.append(element("p", "diagnosis-hint", "Todavía no hay diagnósticos escritos en las fichas activas."));
        return panel;
    }
    panel.append(element("p", "diagnosis-hint", "Se agrupa por el texto completo de Diagnóstico, ignorando tildes, mayúsculas y espacios extra."));
    const table = element("table", "diagnosis-table");
    table.setAttribute("aria-labelledby", title.id);
    const head = table.createTHead().insertRow();
    for (const label of ["Diagnóstico", "Pacientes"]) {
        const column = element("th", "", label);
        column.scope = "col";
        head.append(column);
    }
    const body = table.createTBody();
    for (const group of groups) {
        const row = body.insertRow();
        const label = element("th", "", group.label);
        label.scope = "row";
        row.append(label, element("td", "", String(group.count)));
    }
    panel.append(table);
    return panel;
}

async function updateProfile(changes) {
    const profile = await state.records.saveProfile(state.user, changes);
    state.profile = profile;
    applyAppearance();
    renderSpace();
}

function editHospital(afterSave) {
    openDialog({
        title: state.profile.hospital ? "Editar nombre del hospital" : "Nombre del hospital",
        body: [textField("Nombre", "hospital", state.profile.hospital, { required: true, maxLength: 70 })],
        submit: async fields => {
            const hospital = String(fields.get("hospital")).trim();
            if (!hospital) throw new Error("Ingresá el nombre del hospital.");
            await updateProfile({ hospital });
            return () => {
                if (state.settings) renderSettings();
                if (state.phrase) setSearch($("global-search").value);
                if (state.view === "stats") loadStats();
                if (afterSave) afterSave();
                toast("Nombre del hospital guardado.");
            };
        }
    });
}

function openSettings(tab = "profile") {
    setSpaceMenu(false);
    if (state.mobileOpen) closeSidebar();
    state.settings = tab;
    $("workspace").hidden = true;
    $("settings").hidden = false;
    renderSettings();
    $("settings-tabs").querySelector('[data-settings="' + tab + '"]').focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function closeSettings() {
    state.settings = "";
    $("settings").hidden = true;
    $("workspace").hidden = false;
    $("account-button").focus();
    window.scrollTo(0, 0);
}

const settingNames = { profile: "Perfil", appearance: "Personalización", spaces: "Espacios", security: "Seguridad" };

function renderSettings() {
    const tab = state.settings;
    if (!tab) return;
    const host = $("settings-content");
    host.replaceChildren(element("h2", "", settingNames[tab]));
    for (const button of $("settings-tabs").querySelectorAll("button")) {
        if (button.dataset.settings === tab) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    }
    const renderers = { profile: renderProfile, appearance: renderAppearance, spaces: renderSpaces, security: renderSecurity };
    renderers[tab](host);
}

function settingsRow(label, value, control) {
    const row = element("div", "settings-row");
    const leading = element("div", "row-leading");
    leading.append(element("strong", "", label));
    if (value) leading.append(element("span", "", value));
    row.append(leading);
    if (control) row.append(control);
    return row;
}

function avatarPath() { return state.user.id + "/profile/foto"; }

function fillAvatar(target) {
    if (!state.avatarUrl) {
        target.replaceChildren(icon("user"));
        return;
    }
    const image = element("img");
    image.src = state.avatarUrl;
    image.alt = "";
    image.addEventListener("error", () => image.replaceWith(icon("user")), { once: true });
    target.replaceChildren(image);
}

function renderAvatars() {
    fillAvatar($("account-button"));
    if ($("profile-avatar")) fillAvatar($("profile-avatar"));
}

async function refreshAvatar() {
    const epoch = state.epoch;
    const sequence = ++avatarSequence;
    let url = "";
    if (state.profile.avatar) {
        try {
            const blob = await state.records.download(avatarPath());
            if (epoch !== state.epoch || sequence !== avatarSequence) return;
            url = URL.createObjectURL(blob);
        } catch (error) {
            if (epoch !== state.epoch || sequence !== avatarSequence || handleAccessError(error)) return;
        }
    }
    if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
    state.avatarUrl = url;
    renderAvatars();
}

function renderProfile(host) {
    const wrap = element("div", "profile-avatar-wrap");
    const avatar = element("div", "profile-avatar");
    avatar.id = "profile-avatar";
    avatar.setAttribute("aria-hidden", "true");
    fillAvatar(avatar);
    wrap.append(avatar, iconButton("edit", "Cambiar foto de perfil", editAvatar));
    const items = element("div", "settings-panel");
    items.append(
        settingsRow("Nombre y apellido", state.profile.name || "Sin nombre", iconButton("edit", "Editar nombre de perfil", () => editProfileField("name", "Nombre y apellido", true))),
        settingsRow("Especialidad", state.profile.specialty || "Sin indicar", iconButton("edit", "Editar especialidad", () => editProfileField("specialty", "Especialidad"))),
        settingsRow("Correo electrónico", state.demo ? "Cuenta ficticia" : state.user.email, state.demo ? null : iconButton("edit", "Cambiar correo electrónico", editEmail))
    );
    host.append(wrap, items);
    if (state.profile.avatar) host.append(actionButton("Quitar foto", "trash", removeAvatar));
}

function editProfileField(key, label, required = false) {
    openDialog({
        title: "Editar " + label.toLocaleLowerCase("es-AR"),
        body: [textField(label, key, state.profile[key], { required, autocomplete: key === "name" ? "name" : "off" })],
        submit: async fields => {
            const value = String(fields.get(key)).trim();
            if (required && !value) throw new Error("Ingresá tu nombre y apellido.");
            await updateProfile({ [key]: value });
            return () => {
                renderSettings();
                toast("Perfil actualizado.");
            };
        }
    });
}

function editAvatar() {
    openDialog({
        title: "Cambiar foto de perfil",
        body: [element("p", "", "JPG, PNG o WebP · Hasta 10 MB."), imageField()],
        submitLabel: "Subir",
        submit: async fields => {
            const file = fields.get("images");
            checkImages([file]);
            await state.records.upload(avatarPath(), file, true);
            if (!state.profile.avatar) await updateProfile({ avatar: true });
            return () => {
                refreshAvatar();
                renderSettings();
                toast("Foto actualizada.");
            };
        }
    });
}

function removeAvatar() {
    openDialog({
        title: "Quitar foto de perfil",
        body: [element("p", "", "Se eliminará la imagen que aparece en tu perfil.")],
        submitLabel: "Quitar",
        danger: true,
        submit: async () => {
            try {
                await state.records.remove(avatarPath());
            } catch (error) {
                if (error.status !== 404) throw error;
            }
            await updateProfile({ avatar: false });
            return () => {
                refreshAvatar();
                renderSettings();
                toast("Foto eliminada.");
            };
        }
    });
}

function editEmail() {
    openDialog({
        title: "Cambiar correo electrónico",
        body: [textField("Correo nuevo", "email", "", { type: "email", required: true, autocomplete: "email" })],
        submitLabel: "Enviar confirmación",
        submit: async fields => {
            const email = String(fields.get("email")).trim();
            if (email.toLowerCase() === state.user.email.toLowerCase()) throw new Error("Ingresá un correo diferente al actual.");
            await cloud.updateUser({ email });
            return () => toast("Revisá ambos correos para confirmar el cambio.");
        }
    });
}

function renderAppearance(host) {
    const panel = element("div", "settings-panel");
    const choices = [
        ["theme", "Tema", { system: "Del sistema", light: "Claro", dark: "Oscuro" }],
        ["accent", "Color de acento", { blue: "Azul", teal: "Verde petróleo", orange: "Terracota", rose: "Rosa" }],
        ["font", "Tipografía", { system: "Del sistema", humanist: "Trebuchet", serif: "Georgia" }]
    ];
    for (const [key, label, options] of choices) {
        const select = element("select");
        select.setAttribute("aria-label", label);
        for (const [value, text] of Object.entries(options)) {
            const option = element("option", "", text);
            option.value = value;
            select.append(option);
        }
        select.value = state.profile[key];
        select.addEventListener("change", async () => {
            const controls = [...panel.querySelectorAll("select")];
            for (const control of controls) control.disabled = true;
            try {
                await updateProfile({ [key]: select.value });
                toast("Preferencia guardada.");
            } catch (error) {
                select.value = state.profile[key];
                if (!handleAccessError(error)) toast(friendlyError(error), true);
            } finally {
                for (const control of controls) control.disabled = false;
            }
        });
        panel.append(settingsRow(label, "", select));
    }
    host.append(panel);
}

function renderSpaces(host) {
    const panel = element("div", "settings-panel");
    panel.append(
        settingsRow("Privado", "Consultorio privado"),
        settingsRow("Hospital", state.profile.hospital || "Sin nombre asignado", iconButton("edit", "Editar nombre del hospital", () => editHospital()))
    );
    const archives = element("div", "settings-panel archive-panel");
    archives.append(element("h3", "", "Fichas archivadas"));
    const list = element("div", "archive-list");
    archives.append(list);
    host.append(panel, archives);
    loadArchive(list);
}

async function loadArchive(list) {
    const loading = element("p", "list-hint", "Cargando archivo…");
    list.replaceChildren(loading);
    const epoch = state.epoch;
    try {
        const [privateList, hospitalList] = await Promise.all([
            state.records.patients("private", true), state.records.patients("hospital", true)
        ]);
        if (epoch !== state.epoch || !list.isConnected) return;
        list.replaceChildren();
        for (const [space, patients] of [["private", privateList], ["hospital", hospitalList]]) {
            for (const patient of patients) {
                const row = element("div", "archived-item");
                row.append(element("span", "", fullName(patient) + " · " + spaceName(space)),
                    iconButton("transfer", "Cambiar de espacio: " + fullName(patient), () => changePatientSpace(patient)),
                    iconButton("restore", "Restaurar ficha de " + fullName(patient), () => changeArchive(patient, false)));
                list.append(row);
            }
        }
        if (!list.childElementCount) list.append(element("p", "list-hint", "No hay fichas archivadas."));
    } catch (error) {
        if (epoch !== state.epoch || !list.isConnected || handleAccessError(error)) return;
        loading.textContent = friendlyError(error);
        list.append(actionButton("Reintentar", "", () => loadArchive(list)));
    }
}

function renderSecurity(host) {
    const panel = element("div", "settings-panel");
    if (state.demo) {
        host.append(element("p", "settings-note", "Estás usando la demostración. Los cambios se descartan al salir."));
    }
    panel.append(settingsRow("Contraseña", state.demo ? "Disponible al iniciar sesión con una cuenta." : "Usá tu contraseña actual para elegir una nueva.",
        iconButton("edit", "Cambiar contraseña", editPassword)));
    panel.append(settingsRow("Sesión", state.demo ? "Salir de la demostración" : "Cerrar la sesión de esta pestaña",
        iconButton("logout", state.demo ? "Salir de la demostración" : "Cerrar sesión", confirmLogout)));
    host.append(panel);
}

function editPassword() {
    if (state.demo) {
        openDialog({
            title: "Cambiar contraseña",
            body: [element("p", "", "Iniciá sesión con una cuenta de Pacientes para cambiar su contraseña.")]
        });
        return;
    }
    const user = state.user;
    const newPasswordOptions = { type: "password", required: true, minLength: 10, maxLength: 72, autocomplete: "new-password" };
    const username = element("input");
    Object.assign(username, { type: "email", value: user.email, autocomplete: "username", hidden: true });
    openDialog({
        title: "Cambiar contraseña",
        body: [
            username,
            textField("Contraseña actual", "current_password", "", { type: "password", required: true, autocomplete: "current-password" }),
            textField("Contraseña nueva", "new_password", "", newPasswordOptions),
            textField("Confirmá la contraseña nueva", "confirm_password", "", newPasswordOptions)
        ],
        submit: async fields => {
            const current = fields.get("current_password");
            const next = fields.get("new_password");
            if (next !== fields.get("confirm_password")) throw new Error("Las contraseñas nuevas no coinciden.");
            if (next.length < 10) throw new Error("La contraseña nueva debe tener al menos 10 caracteres.");
            if (new TextEncoder().encode(next).length > 72) throw new Error("La contraseña nueva es demasiado larga.");
            if (current === next) throw new Error("Elegí una contraseña distinta de la actual.");
            await cloud.changePassword(user, current, next);
            return () => toast("Contraseña actualizada.");
        }
    });
}

function confirmLogout() {
    openDialog({
        title: state.demo ? "Salir de la demostración" : "Cerrar sesión",
        body: [element("p", "", state.demo ? "Los cambios de esta demostración se van a descartar." : "Podés volver a ingresar con tu correo y contraseña.")],
        submitLabel: state.demo ? "Salir" : "Cerrar sesión",
        submit: async () => {
            if (!state.demo) {
                try { await cloud.logout(); } catch { return () => showAuth("La sesión se cerró en esta pestaña. No hubo conexión para confirmarlo con Supabase.", true); }
            }
            return () => showAuth();
        }
    });
}

function wireEvents() {
    window.addEventListener("storage", event => {
        if (event.storageArea === localStorage && (event.key === SESSION_KEY || event.key === null)) {
            cloud.syncSavedSession();
        }
    });
    $("auth-form").addEventListener("submit", submitAuth);
    $("toggle-password").addEventListener("click", () => presentPassword($("auth-password").type === "password"));
    $("auth-switch").addEventListener("click", async () => {
        if (authMode === "recovery") {
            $("auth-switch").disabled = true;
            $("auth-submit").disabled = true;
            await cloud.logout().catch(() => {});
            $("auth-switch").disabled = false;
            $("auth-submit").disabled = false;
        }
        const mode = authMode === "login" ? "register" : "login";
        setAuthMode(mode);
        $(mode === "register" ? "auth-name" : "auth-email").focus();
    });
    $("auth-reset").addEventListener("click", () => {
        setAuthMode("forgot");
        $("auth-email").focus();
    });
    $("demo-start").addEventListener("click", async () => {
        $("demo-start").disabled = true;
        try {
            await signIn({ id: DEMO_ID }, true);
        } catch (error) {
            showAuth(friendlyError(error), true);
        } finally {
            $("demo-start").disabled = false;
        }
    });
    $("space-menu-button").addEventListener("click", () => setSpaceMenu($("space-menu").hidden));
    $("space-menu").addEventListener("click", event => {
        const choice = event.target.closest("[data-space]");
        if (choice) enterSpace(choice.dataset.space);
    });
    document.addEventListener("click", event => {
        if (!$("space-menu").hidden && !event.target.closest(".workspace-picker")) setSpaceMenu(false);
    });
    $("sidebar-open").addEventListener("click", openSidebar);
    $("sidebar-close").addEventListener("click", () => closeSidebar(true));
    $("drawer-backdrop").addEventListener("click", () => closeSidebar(true));
    $("new-patient").addEventListener("click", () => editPatient());
    $("stats-button").addEventListener("click", toggleStats);
    $("global-search").addEventListener("input", event => setSearch(event.currentTarget.value));
    $("search-clear").addEventListener("click", () => {
        clearSearch();
        $("global-search").focus();
    });
    $("account-button").addEventListener("click", () => openSettings());
    $("settings-back").addEventListener("click", closeSettings);
    $("settings-tabs").addEventListener("click", event => {
        const button = event.target.closest("[data-settings]");
        if (button) openSettings(button.dataset.settings);
    });
    $("dialog-form").addEventListener("submit", submitDialog);
    for (const id of ["dialog-close", "dialog-cancel"]) $(id).addEventListener("click", () => $("app-dialog").close());
    $("app-dialog").addEventListener("cancel", event => {
        if ($("dialog-submit").disabled) event.preventDefault();
    });
    $("app-dialog").addEventListener("close", () => {
        if (dialogImage) URL.revokeObjectURL(dialogImage);
        dialogImage = "";
        if ($("app-dialog").open) return;
        dialogSubmit = null;
        $("dialog-body").replaceChildren();
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || $("app-dialog").open || $("workspace").hidden) return;
        if (!$("space-menu").hidden) {
            setSpaceMenu(false);
            $("space-menu-button").focus();
        } else if (state.mobileOpen) {
            closeSidebar(true);
        } else if ($("global-search").value) {
            clearSearch();
            $("global-search").focus();
        }
    });
    mediaDark.addEventListener("change", applyAppearance);
    mediaMobile.addEventListener("change", () => {
        state.mobileOpen = false;
        renderSidebarMode();
    });
    window.addEventListener("resize", renderSidebarMode);
    wireSidebar();
}

bootstrap();
