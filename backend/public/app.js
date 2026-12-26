(() => {
  "use strict";

  const TOKEN_KEY = "campusevent_jwt";
  const VERIFIER_ROLES = new Set(["organizer", "club_representative", "administrator"]);
  const BASE64_PATTERN = /^[A-Za-z0-9+/=]+$/;

  let currentUser = null;
  let activeEvent = null;
  let lastTicket = null;
  let cachedEvents = [];

  const el = {
    healthBadge: document.getElementById("health-badge"),
    sessionInfo: document.getElementById("session-info"),
    logoutBtn: document.getElementById("logout-btn"),
    statusBanner: document.getElementById("status-banner"),
    tabButtons: Array.from(document.querySelectorAll(".tab-btn")),
    tabPanels: {
      events: document.getElementById("tab-events"),
      ticket: document.getElementById("tab-ticket"),
      manage: document.getElementById("tab-manage"),
      verify: document.getElementById("tab-verify"),
      account: document.getElementById("tab-account")
    },
    searchForm: document.getElementById("search-form"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    eventsCount: document.getElementById("events-count"),
    eventsList: document.getElementById("events-list"),
    detailCard: document.getElementById("event-detail-card"),
    detailTitle: document.getElementById("detail-title"),
    detailMeta: document.getElementById("detail-meta"),
    detailDesc: document.getElementById("detail-description"),
    detailCloseBtn: document.getElementById("detail-close-btn"),
    registerStudentRow: document.getElementById("register-student-row"),
    targetStudentId: document.getElementById("target-student-id"),
    registerTicketBtn: document.getElementById("register-ticket-btn"),
    ticketEmpty: document.getElementById("ticket-empty"),
    ticketResult: document.getElementById("ticket-result"),
    qrImage: document.getElementById("qr-image"),
    ticketMeta: document.getElementById("ticket-meta"),
    qrTokenValue: document.getElementById("qr-token-value"),
    copyTokenBtn: document.getElementById("copy-token-btn"),
    sendToVerifyBtn: document.getElementById("send-to-verify-btn"),
    manageRoleNote: document.getElementById("manage-role-note"),
    eventForm: document.getElementById("event-form"),
    eventFormHeading: document.getElementById("event-form-heading"),
    editEventId: document.getElementById("edit-event-id"),
    eventTitle: document.getElementById("event-title"),
    eventCategory: document.getElementById("event-category"),
    eventDescription: document.getElementById("event-description"),
    eventLocation: document.getElementById("event-location"),
    eventCapacity: document.getElementById("event-capacity"),
    eventDate: document.getElementById("event-date"),
    eventTime: document.getElementById("event-time"),
    eventEndTime: document.getElementById("event-end-time"),
    eventSubmitBtn: document.getElementById("event-submit-btn"),
    eventCancelEditBtn: document.getElementById("event-cancel-edit-btn"),
    verifyRoleNote: document.getElementById("verify-role-note"),
    verifyForm: document.getElementById("verify-form"),
    verifyToken: document.getElementById("verify-token"),
    verifySubmitBtn: document.getElementById("verify-submit-btn"),
    verifyResult: document.getElementById("verify-result"),
    authForms: document.getElementById("auth-forms"),
    loginForm: document.getElementById("login-form"),
    loginEmail: document.getElementById("login-email"),
    loginPassword: document.getElementById("login-password"),
    registerForm: document.getElementById("register-form"),
    regName: document.getElementById("reg-name"),
    regEmail: document.getElementById("reg-email"),
    regPassword: document.getElementById("reg-password"),
    profileCard: document.getElementById("profile-card"),
    profileDetails: document.getElementById("profile-details"),
    refreshProfileBtn: document.getElementById("refresh-profile-btn")
  };

  function getToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || "";
    } catch (_) {
      return "";
    }
  }

  function setToken(token) {
    try {
      if (token) {
        sessionStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch (_) {
      // Storage may be unavailable in restricted contexts.
    }
  }

  function showBanner(message, type) {
    el.statusBanner.textContent = message;
    el.statusBanner.className = "banner banner-" + (type || "info");
    el.statusBanner.hidden = false;
  }

  function hideBanner() {
    el.statusBanner.hidden = true;
  }

  function clearChildren(node) {
    node.replaceChildren();
  }

  function addMetaItem(container, label, value) {
    const item = document.createElement("div");
    item.className = "meta-item";
    const key = document.createElement("span");
    key.textContent = label;
    const val = document.createElement("strong");
    val.textContent = value == null || value === "" ? "-" : String(value);
    item.append(key, val);
    container.append(item);
  }

  function switchTab(name) {
    hideBanner();
    for (const btn of el.tabButtons) {
      btn.classList.toggle("active", btn.dataset.tab === name);
    }
    for (const [key, panel] of Object.entries(el.tabPanels)) {
      panel.hidden = key !== name;
    }
  }

  async function apiRequest(path, options = {}) {
    const headers = Object.assign({}, options.headers);
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    const token = getToken();
    if (token && !options.skipAuth) {
      headers.Authorization = "Bearer " + token;
    }
    const response = await fetch(path, {
      method: options.method || "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  }

  async function checkHealth() {
    try {
      const res = await apiRequest("/health", { skipAuth: true });
      if (res.ok && res.data && res.data.status === "ok") {
        el.healthBadge.textContent = "API Online";
        el.healthBadge.className = "badge badge-ok";
        return;
      }
    } catch (_) {
      // Handled below.
    }
    el.healthBadge.textContent = "API Offline";
    el.healthBadge.className = "badge badge-err";
  }

  function renderSession() {
    const loggedIn = Boolean(currentUser);
    const isClubRep = loggedIn && currentUser.role === "club_representative";
    const isVerifier = loggedIn && VERIFIER_ROLES.has(currentUser.role);

    el.sessionInfo.textContent = loggedIn
      ? currentUser.name + " (" + currentUser.role + ")"
      : "Guest";
    el.logoutBtn.hidden = !loggedIn;
    el.authForms.hidden = loggedIn;
    el.profileCard.hidden = !loggedIn;

    clearChildren(el.profileDetails);
    if (loggedIn) {
      addMetaItem(el.profileDetails, "User ID", currentUser.userId);
      addMetaItem(el.profileDetails, "Name", currentUser.name);
      addMetaItem(el.profileDetails, "Email", currentUser.email);
      addMetaItem(el.profileDetails, "Role", currentUser.role);
      addMetaItem(el.profileDetails, "Status", currentUser.status || "active");
    }

    el.eventForm.hidden = !isClubRep;
    el.manageRoleNote.textContent = isClubRep
      ? "Signed in as club_representative. You can create new events and edit your own events."
      : "Event creation and editing require a club_representative account.";

    el.verifySubmitBtn.disabled = !isVerifier;
    el.verifyRoleNote.textContent = isVerifier
      ? "Signed in as " + currentUser.role + ". You can verify QR tickets for authorized events."
      : "Sign in as organizer, club_representative, or administrator to verify QR tickets.";

    el.registerStudentRow.hidden = !(loggedIn && currentUser.role !== "student");
    el.sendToVerifyBtn.hidden = !(lastTicket && isVerifier);

    renderEvents(cachedEvents);
  }

  async function restoreSession() {
    if (!getToken()) {
      currentUser = null;
      renderSession();
      return;
    }
    const res = await apiRequest("/api/v1/users/me");
    if (res.ok && res.data) {
      currentUser = res.data.user || res.data;
    } else {
      setToken("");
      currentUser = null;
    }
    renderSession();
  }

  function renderEvents(events) {
    clearChildren(el.eventsList);
    el.eventsCount.textContent = events.length + " event(s) found.";

    if (events.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No events match your search yet.";
      el.eventsList.append(empty);
      return;
    }

    for (const ev of events) {
      const card = document.createElement("article");
      card.className = "card event-card";

      const top = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = ev.title;
      const meta1 = document.createElement("p");
      meta1.className = "event-meta";
      meta1.textContent = ev.date + " at " + ev.time + " | " + ev.location;
      const meta2 = document.createElement("p");
      meta2.className = "event-meta";
      meta2.textContent = "Event #" + ev.id + " | Organizer #" + ev.organizerId;
      const desc = document.createElement("p");
      desc.className = "event-desc";
      desc.textContent = ev.description;
      top.append(title, meta1, meta2, desc);

      const actions = document.createElement("div");
      actions.className = "btn-row";

      const detailsBtn = document.createElement("button");
      detailsBtn.type = "button";
      detailsBtn.className = "btn btn-primary btn-sm";
      detailsBtn.textContent = "View & Register";
      detailsBtn.addEventListener("click", () => openEventDetail(ev.id));
      actions.append(detailsBtn);

      const canEdit = currentUser
        && currentUser.role === "club_representative"
        && Number(ev.organizerId) === Number(currentUser.userId);
      if (canEdit) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-outline btn-sm";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startEditEvent(ev));
        actions.append(editBtn);
      }

      card.append(top, actions);
      el.eventsList.append(card);
    }
  }

  async function loadEvents(search) {
    const query = search && search.trim()
      ? "?search=" + encodeURIComponent(search.trim())
      : "";
    try {
      const res = await apiRequest("/api/v1/events" + query, { skipAuth: true });
      if (!res.ok || !Array.isArray(res.data)) {
        showBanner((res.data && res.data.message) || "Failed to load events.", "err");
        return;
      }
      cachedEvents = res.data;
      renderEvents(cachedEvents);
    } catch (_) {
      showBanner("Could not reach the events endpoint.", "err");
    }
  }

  async function openEventDetail(eventId) {
    const res = await apiRequest("/api/v1/events/" + encodeURIComponent(String(eventId)), { skipAuth: true });
    if (!res.ok || !res.data) {
      showBanner((res.data && res.data.message) || "Event details could not be loaded.", "err");
      return;
    }
    activeEvent = res.data;
    el.detailTitle.textContent = activeEvent.title;
    el.detailDesc.textContent = activeEvent.description;
    clearChildren(el.detailMeta);
    addMetaItem(el.detailMeta, "Event ID", activeEvent.id);
    addMetaItem(el.detailMeta, "Date", activeEvent.date);
    addMetaItem(el.detailMeta, "Time", activeEvent.time);
    addMetaItem(el.detailMeta, "Location", activeEvent.location);
    addMetaItem(el.detailMeta, "Organizer ID", activeEvent.organizerId);
    el.detailCard.hidden = false;
    el.detailCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderTicket(ticketData, eventTitle) {
    lastTicket = ticketData;
    el.ticketEmpty.hidden = true;
    el.ticketResult.hidden = false;

    if (typeof ticketData.qrImageBase64 === "string" && BASE64_PATTERN.test(ticketData.qrImageBase64)) {
      el.qrImage.src = "data:image/png;base64," + ticketData.qrImageBase64;
      el.qrImage.hidden = false;
    } else {
      el.qrImage.hidden = true;
    }

    clearChildren(el.ticketMeta);
    addMetaItem(el.ticketMeta, "Event", eventTitle || (activeEvent ? activeEvent.title : "-"));
    addMetaItem(el.ticketMeta, "Ticket ID", ticketData.ticketId);
    addMetaItem(el.ticketMeta, "Registration ID", ticketData.registrationId);
    addMetaItem(el.ticketMeta, "Status", ticketData.ticketStatus);

    el.qrTokenValue.textContent = ticketData.qrToken || "";
    const isVerifier = currentUser && VERIFIER_ROLES.has(currentUser.role);
    el.sendToVerifyBtn.hidden = !isVerifier;
  }

  async function handleTicketRegister() {
    if (!activeEvent) {
      return;
    }
    if (!currentUser) {
      switchTab("account");
      showBanner("Please sign in first to register for an event.", "info");
      return;
    }

    const payload = { eventId: Number(activeEvent.id) };
    if (currentUser.role !== "student") {
      const rawStudentId = el.targetStudentId.value.trim();
      if (rawStudentId !== "") {
        const parsed = Number.parseInt(rawStudentId, 10);
        if (!Number.isSafeInteger(parsed) || parsed <= 0) {
          showBanner("Student ID must be a positive integer.", "err");
          return;
        }
        payload.studentId = parsed;
      }
    }

    const res = await apiRequest("/api/v1/tickets/register", {
      method: "POST",
      body: payload
    });
    if (!res.ok || !res.data) {
      showBanner(((res.data && res.data.message) || "Ticket registration failed.") + " (HTTP " + res.status + ")", "err");
      return;
    }

    renderTicket(res.data, activeEvent.title);
    switchTab("ticket");
    showBanner(res.data.message || "QR ticket issued.", "ok");
  }

  function resetEventForm() {
    el.eventForm.reset();
    el.editEventId.value = "";
    el.eventFormHeading.textContent = "Create Event";
    el.eventSubmitBtn.textContent = "Create Event";
    el.eventCancelEditBtn.hidden = true;
  }

  function startEditEvent(ev) {
    el.editEventId.value = String(ev.id);
    el.eventTitle.value = ev.title || "";
    el.eventDescription.value = ev.description || "";
    el.eventLocation.value = ev.location || "";
    el.eventDate.value = ev.date || "";
    el.eventTime.value = ev.time || "";
    el.eventCategory.value = "";
    el.eventEndTime.value = "";
    el.eventCapacity.value = "";
    el.eventFormHeading.textContent = "Edit Event #" + ev.id;
    el.eventSubmitBtn.textContent = "Save Changes";
    el.eventCancelEditBtn.hidden = false;
    switchTab("manage");
    showBanner("Note: GET /events does not return capacity, category, or endTime. Enter the desired capacity before saving.", "info");
  }

  async function handleEventSubmit(event) {
    event.preventDefault();
    const capacity = Number.parseInt(el.eventCapacity.value, 10);
    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
      showBanner("Capacity must be a positive integer.", "err");
      return;
    }

    const payload = {
      title: el.eventTitle.value.trim(),
      description: el.eventDescription.value.trim(),
      location: el.eventLocation.value.trim(),
      date: el.eventDate.value,
      time: el.eventTime.value,
      capacity
    };
    const category = el.eventCategory.value.trim();
    const endTime = el.eventEndTime.value.trim();
    if (category) {
      payload.category = category;
    }
    if (endTime) {
      payload.endTime = endTime;
    }

    const editId = el.editEventId.value.trim();
    const path = editId ? "/api/v1/events/" + encodeURIComponent(editId) : "/api/v1/events";
    const method = editId ? "PUT" : "POST";

    const res = await apiRequest(path, { method, body: payload });
    if (!res.ok || !res.data) {
      showBanner(((res.data && res.data.message) || "Could not save event.") + " (HTTP " + res.status + ")", "err");
      return;
    }

    resetEventForm();
    await loadEvents(el.searchInput.value);
    switchTab("events");
    showBanner(editId ? "Event updated successfully." : "Event created successfully.", "ok");
  }

  function renderVerifyResult(ok, status, data) {
    clearChildren(el.verifyResult);
    el.verifyResult.hidden = false;
    el.verifyResult.className = "result-box " + (ok ? "result-ok" : "result-err");

    const heading = document.createElement("strong");
    heading.textContent = (data && data.message)
      ? data.message + " (HTTP " + status + ")"
      : (ok ? "Ticket verified." : "Verification failed.") + " (HTTP " + status + ")";
    el.verifyResult.append(heading);

    if (ok && data) {
      const grid = document.createElement("div");
      grid.className = "meta-grid";
      addMetaItem(grid, "Attendance ID", data.attendanceId);
      addMetaItem(grid, "Event ID", data.eventId);
      addMetaItem(grid, "Student ID", data.studentId);
      addMetaItem(grid, "Ticket Status", data.ticketStatus);
      el.verifyResult.append(grid);
    }
  }

  async function handleVerifySubmit(event) {
    event.preventDefault();
    const qrToken = el.verifyToken.value.trim();
    if (!qrToken) {
      return;
    }
    const res = await apiRequest("/api/v1/tickets/verify", {
      method: "POST",
      body: { qrToken }
    });
    renderVerifyResult(res.ok, res.status, res.data);
  }

  async function handleLogin(event) {
    event.preventDefault();
    const res = await apiRequest("/api/v1/auth/login", {
      method: "POST",
      skipAuth: true,
      body: {
        email: el.loginEmail.value.trim(),
        password: el.loginPassword.value
      }
    });
    if (!res.ok || !res.data || !res.data.token) {
      showBanner(((res.data && res.data.message) || "Login failed.") + " (HTTP " + res.status + ")", "err");
      return;
    }
    setToken(res.data.token);
    el.loginForm.reset();
    await restoreSession();
    switchTab("events");
    showBanner("Signed in successfully.", "ok");
  }

  async function handleRegister(event) {
    event.preventDefault();
    const res = await apiRequest("/api/v1/auth/register", {
      method: "POST",
      skipAuth: true,
      body: {
        name: el.regName.value.trim(),
        email: el.regEmail.value.trim(),
        password: el.regPassword.value
      }
    });
    if (!res.ok) {
      showBanner(((res.data && res.data.message) || "Registration failed.") + " (HTTP " + res.status + ")", "err");
      return;
    }
    el.loginEmail.value = el.regEmail.value.trim();
    el.registerForm.reset();
    showBanner((res.data && res.data.message) || "Account created. You can now sign in.", "ok");
  }

  function handleLogout() {
    setToken("");
    currentUser = null;
    resetEventForm();
    el.verifyResult.hidden = true;
    renderSession();
    showBanner("Signed out.", "info");
  }

  async function handleCopyToken() {
    const token = el.qrTokenValue.textContent || "";
    if (!token) {
      return;
    }
    try {
      await navigator.clipboard.writeText(token);
      showBanner("QR token copied to clipboard.", "ok");
    } catch (_) {
      showBanner("Copy failed. Select and copy the token manually.", "info");
    }
  }

  for (const btn of el.tabButtons) {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  }
  el.logoutBtn.addEventListener("click", handleLogout);
  el.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    void loadEvents(el.searchInput.value);
  });
  el.clearSearchBtn.addEventListener("click", () => {
    el.searchInput.value = "";
    void loadEvents("");
  });
  el.detailCloseBtn.addEventListener("click", () => {
    el.detailCard.hidden = true;
    activeEvent = null;
  });
  el.registerTicketBtn.addEventListener("click", handleTicketRegister);
  el.copyTokenBtn.addEventListener("click", handleCopyToken);
  el.sendToVerifyBtn.addEventListener("click", () => {
    if (lastTicket && lastTicket.qrToken) {
      el.verifyToken.value = lastTicket.qrToken;
      switchTab("verify");
    }
  });
  el.eventForm.addEventListener("submit", handleEventSubmit);
  el.eventCancelEditBtn.addEventListener("click", resetEventForm);
  el.verifyForm.addEventListener("submit", handleVerifySubmit);
  el.loginForm.addEventListener("submit", handleLogin);
  el.registerForm.addEventListener("submit", handleRegister);
  el.refreshProfileBtn.addEventListener("click", async () => {
    await restoreSession();
    showBanner("Profile refreshed.", "info");
  });

  void checkHealth();
  restoreSession().catch(() => {
    currentUser = null;
    renderSession();
  });
  void loadEvents("");
})();
