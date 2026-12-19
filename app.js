(() => {
  "use strict";
  const KEYS = { member: "UGET-ISET", manager: "UGET-UGET" };
  const DB = "helpMeUgetDataV1";
  const SESSION = "helpMeUgetSessionV1";
  const departments = ["GP", "TI", "GM", "GE", "COMMERCE"];
  const $ = (id) => document.getElementById(id);
  const esc = (s = "") =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[c])
    );
  const read = () => {
    try {
      return (
        JSON.parse(localStorage.getItem(DB)) || {
          students: [],
          members: [],
          questions: [],
          news: [],
        }
      );
    } catch {
      return { students: [], members: [], questions: [], news: [] };
    }
  };
  const write = (d) => localStorage.setItem(DB, JSON.stringify(d));
  const getSession = () => {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION)) || null;
    } catch {
      return null;
    }
  };
  const setSession = (s) => {
    if (s) sessionStorage.setItem(SESSION, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION);
    renderHeader();
  };
  const current = () => getSession();
  const isMember = (s) => s && (s.role === "member" || s.role === "manager");
  const isManager = (s) => s && s.role === "manager";
  const date = (v) =>
    new Date(v).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  function seed() {
    const d = read();
    if (!d.news.length) {
      d.news = [
        {
          id: crypto.randomUUID(),
          title: "Welcome to HELP ME UGET",
          body: "This platform is a student support prototype. Follow this page for community announcements and updates.",
          image: "",
          createdAt: new Date().toISOString(),
          author: "UGET Team",
        },
        {
          id: crypto.randomUUID(),
          title: "A space for student solidarity",
          body: "Ask questions, share useful information and stay connected with the student community.",
          image: "",
          createdAt: new Date().toISOString(),
          author: "UGET Team",
        },
      ];
      write(d);
    }
  }
  function header() {
    const p = document.body.dataset.page;
    $(
      "site-header"
    ).innerHTML = `<header class="site-header"><div class="container nav-wrap"><a class="brand" href="index.html"><img src="logo-uget.jpeg" alt=""><span>HELP ME UGET<small>STUDENT SUPPORT PLATFORM</small></span></a><button class="menu-toggle" id="menu-toggle" aria-label="Open menu">☰</button><nav class="nav-links" id="nav-links"><a class="${
      p === "home" ? "active" : ""
    }" href="index.html">Home</a><a class="${
      p === "questions" ? "active" : ""
    }" href="questions.html">Questions</a><a class="${
      p === "news" ? "active" : ""
    }" href="news.html">News</a><a class="${
      p === "members" ? "active" : ""
    }" href="members.html">Members</a><a class="${
      p === "login" ? "active" : ""
    }" href="login.html" id="account-link">Login / Register</a><span class="nav-user" id="nav-user"></span></nav></div></header>`;
    $(
      "site-footer"
    ).innerHTML = `<footer class="site-footer"><div class="container footer-wrap"><div><div class="footer-brand">HELP ME UGET</div><p>Student solidarity · Information · Support</p></div><p>© ${new Date().getFullYear()} HELP ME UGET · Student initiative</p></div></footer>`;
    $("menu-toggle").addEventListener("click", () =>
      $("nav-links").classList.toggle("open")
    );
    renderHeader();
  }
  function renderHeader() {
    const s = current(),
      link = $("account-link"),
      label = $("nav-user");
    if (!link) return;
    if (s) {
      link.textContent = "My account";
      label.textContent = `${s.name} · ${s.role}`;
    } else {
      link.textContent = "Login / Register";
      label.textContent = "";
    }
  }
  function initHome() {
    const d = read(),
      box = $("home-news");
    box.innerHTML =
      d.news
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3)
        .map(newsCard)
        .join("") || `<div class="empty-state">No news published yet.</div>`;
  }
  function newsCard(n) {
    return `<article class="news-card">${
      n.image
        ? `<img src="${esc(
            n.image
          )}" alt="" onerror="this.style.display='none'">`
        : ""
    }<div class="news-content"><div class="meta">${date(n.createdAt)} · ${esc(
      n.author || "UGET"
    )}</div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></div></article>`;
  }
  function initQuestions() {
    const form = $("question-form"),
      list = $("questions-list"),
      search = $("question-search"),
      filter = $("question-filter");
    const draw = () => {
      const d = read(),
        q = (search.value || "").toLowerCase(),
        f = filter.value;
      const items = d.questions
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .filter((x) => (x.title + " " + x.body).toLowerCase().includes(q))
        .filter(
          (x) => f === "all" || (f === "answered" ? !!x.answer : !x.answer)
        );
      list.innerHTML = items.length
        ? items
            .map((x) => {
              const s = current(),
                canAnswer = isManager(s);
              const publicAuthor = x.anonymous ? "Anonymous student" : x.author;
              return `<article class="question-card"><div class="question-top"><div><h3>${esc(
                x.title
              )}</h3><div class="meta">${esc(publicAuthor)} · ${date(
                x.createdAt
              )}</div></div><span class="status ${
                x.answer ? "answered" : ""
              }">${
                x.answer ? "ANSWERED" : "WAITING FOR ANSWER"
              }</span></div><p>${esc(x.body)}</p>${
                x.answer
                  ? `<div class="answer-box"><strong>UGET RESPONSE · ${esc(
                      x.answerBy || "UGET member"
                    )}</strong><p>${esc(x.answer)}</p></div>`
                  : ""
              }${
                canAnswer && !x.answer
                  ? `<form class="answer-form" data-answer-id="${esc(
                      x.id
                    )}"><label>Write an official answer</label><textarea name="answer" rows="3" required maxlength="3000"></textarea><button class="btn" type="submit">Publish answer</button></form>`
                  : ""
              }</article>`;
            })
            .join("")
        : `<div class="empty-state">No questions found. Try another search or be the first to ask.</div>`;
      list.querySelectorAll(".answer-form").forEach((f) =>
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          const s = current();
          if (!isManager(s)) return;
          const d = read(),
            item = d.questions.find((x) => x.id === f.dataset.answerId);
          if (!item) return;
          item.answer = f.elements.answer.value.trim();
          item.answerBy = s.name;
          item.answeredAt = new Date().toISOString();
          write(d);
          draw();
        })
      );
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const s = current(),
        msg = $("question-message");
      if (!s || s.role !== "student") {
        msg.textContent =
          "Please create a student account or sign in before asking a question.";
        return;
      }
      const d = read();
      d.questions.push({
        id: crypto.randomUUID(),
        title: $("question-title").value.trim(),
        body: $("question-body").value.trim(),
        anonymous: $("question-anon").checked,
        author: s.name,
        studentEmail: s.email,
        createdAt: new Date().toISOString(),
        answer: "",
        answerBy: "",
      });
      write(d);
      form.reset();
      $("question-anon").checked = true;
      msg.textContent = "Your question has been published.";
      draw();
    });
    search.addEventListener("input", draw);
    filter.addEventListener("change", draw);
    draw();
  }
  function initNews() {
    const s = current(),
      form = $("news-form");
    if (isMember(s)) $("news-publisher").classList.remove("hidden");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isMember(current())) return;
      const d = read();
      d.news.push({
        id: crypto.randomUUID(),
        title: $("news-title").value.trim(),
        body: $("news-body").value.trim(),
        image: $("news-image").value.trim(),
        createdAt: new Date().toISOString(),
        author: current().name,
      });
      write(d);
      form.reset();
      $("news-message").textContent = "Announcement published.";
      draw();
    });
    function draw() {
      const d = read();
      $("news-list").innerHTML =
        d.news
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(newsCard)
          .join("") || `<div class="empty-state">No announcements yet.</div>`;
    }
    draw();
  }
  function initMembers() {
    const s = current(),
      form = $("profile-form"),
      note = $("profile-login-note");
    if (isMember(s)) {
      form.classList.remove("hidden");
      note.classList.add("hidden");
      const m = read().members.find((x) => x.id === s.memberId);
      if (m) {
        $("profile-name").value = m.name;
        $("profile-dept").value = m.department;
        $("profile-photo").value = m.photo || "";
        $("profile-contact").value = m.contact || "";
      }
    }
    if (isManager(s)) $("manager-panel").classList.remove("hidden");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const s = current();
      if (!isMember(s)) return;
      const d = read(),
        m = d.members.find((x) => x.id === s.memberId);
      if (!m) return;
      m.name = $("profile-name").value.trim();
      m.department = $("profile-dept").value;
      m.photo = $("profile-photo").value.trim();
      m.contact = $("profile-contact").value.trim();
      s.name = m.name;
      setSession(s);
      write(d);
      $("profile-message").textContent = "Profile saved.";
      draw();
    });
    const search = $("member-search"),
      filter = $("member-filter");
    function draw() {
      const d = read(),
        q = search.value.toLowerCase(),
        dep = filter.value;
      const ms = d.members.filter(
        (m) =>
          (m.name + " " + m.department).toLowerCase().includes(q) &&
          (dep === "all" || m.department === dep)
      );
      $("members-list").innerHTML = ms.length
        ? ms
            .map(
              (m) =>
                `<article class="member-card">${
                  m.photo
                    ? `<img class="avatar" src="${esc(
                        m.photo
                      )}" alt="" onerror="this.outerHTML='<div class=&quot;avatar&quot;>${esc(
                        m.name.slice(0, 1).toUpperCase()
                      )}</div>'">`
                    : `<div class="avatar">${esc(
                        m.name.slice(0, 1).toUpperCase()
                      )}</div>`
                }<div><h3>${esc(m.name)}</h3><p>${esc(m.department)}</p>${
                  m.contact ? `<p>${esc(m.contact)}</p>` : ""
                }</div></article>`
            )
            .join("")
        : `<div class="empty-state">No members match this filter. Members appear here after member registration.</div>`;
      if (isManager(current())) {
        $("manager-list").innerHTML =
          d.members
            .map(
              (m) =>
                `<form class="manager-row" data-id="${esc(m.id)}"><span>${esc(
                  m.name
                )}</span><input name="name" value="${esc(
                  m.name
                )}" aria-label="Member name"><select name="department" aria-label="Department">${departments
                  .map(
                    (x) =>
                      `<option ${
                        m.department === x ? "selected" : ""
                      }>${x}</option>`
                  )
                  .join(
                    ""
                  )}</select><button class="btn" type="submit">Save</button></form>`
            )
            .join("") || `<p class="muted">No members registered yet.</p>`;
        $("manager-list")
          .querySelectorAll("form")
          .forEach((f) =>
            f.addEventListener("submit", (e) => {
              e.preventDefault();
              if (!isManager(current())) return;
              const d = read(),
                m = d.members.find((x) => x.id === f.dataset.id);
              if (!m) return;
              m.name = f.elements.name.value.trim();
              m.department = f.elements.department.value;
              write(d);
              draw();
            })
          );
      }
    }
    search.addEventListener("input", draw);
    filter.addEventListener("change", draw);
    draw();
  }
  function initLogin() {
    const tabs = document.querySelectorAll("[data-tab]"),
      student = $("student-auth"),
      member = $("member-auth");
    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        tabs.forEach((x) => x.classList.toggle("active", x === t));
        student.classList.toggle("hidden", t.dataset.tab !== "student");
        member.classList.toggle("hidden", t.dataset.tab !== "member");
      })
    );
    document.querySelectorAll("[data-auth-mode]").forEach((t) =>
      t.addEventListener("click", () => {
        document
          .querySelectorAll("[data-auth-mode]")
          .forEach((x) => x.classList.toggle("active", x === t));
        $("student-register").classList.toggle(
          "hidden",
          t.dataset.authMode !== "register"
        );
        $("student-login").classList.toggle(
          "hidden",
          t.dataset.authMode !== "login"
        );
      })
    );
    $("student-register").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = read(),
        email = $("reg-email").value.trim().toLowerCase();
      if (d.students.some((x) => x.email === email)) {
        $("register-message").textContent =
          "An account with this email already exists.";
        return;
      }
      d.students.push({
        id: crypto.randomUUID(),
        name: $("reg-name").value.trim(),
        email,
        password: $("reg-password").value,
      });
      write(d);
      setSession({ role: "student", name: $("reg-name").value.trim(), email });
      showSignedIn();
    });
    $("student-login").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("login-email").value.trim().toLowerCase(),
        pass = $("login-password").value,
        d = read(),
        u = d.students.find((x) => x.email === email && x.password === pass);
      if (!u) {
        $("login-message").textContent = "Email or password is incorrect.";
        return;
      }
      setSession({ role: "student", name: u.name, email: u.email });
      showSignedIn();
    });
    $("member-login").addEventListener("submit", (e) => {
      e.preventDefault();
      const key = $("member-key").value,
        name = $("member-name").value.trim(),
        dept = $("member-dept").value;
      if (key !== KEYS.member && key !== KEYS.manager) {
        $("member-message").textContent = "Invalid member access key.";
        return;
      }
      const role = key === KEYS.manager ? "manager" : "member",
        d = read();
      let m = d.members.find(
        (x) =>
          x.name.toLowerCase() === name.toLowerCase() && x.department === dept
      );
      if (!m) {
        m = {
          id: crypto.randomUUID(),
          name,
          department: dept,
          photo: "",
          contact: "",
        };
        d.members.push(m);
        write(d);
      }
      setSession({ role, name: m.name, memberId: m.id });
      showSignedIn();
    });
    $("logout-button").addEventListener("click", () => {
      setSession(null);
      $("signed-in-panel").classList.add("hidden");
      $("student-auth").classList.remove("hidden");
      $("member-auth").classList.add("hidden");
      document.querySelector('[data-tab="student"]').click();
    });
    showSignedIn();
  }
  function showSignedIn() {
    const s = current();
    if (!s) return;
    $("student-auth").classList.add("hidden");
    $("member-auth").classList.add("hidden");
    document.querySelector(".tabs").classList.add("hidden");
    $("signed-in-panel").classList.remove("hidden");
    $("signed-in-title").textContent = `Welcome, ${s.name}`;
    $("signed-in-info").textContent =
      s.role === "student"
        ? "You are signed in with a student account."
        : s.role === "manager"
        ? "You have manager access in this local prototype."
        : "You are signed in as a UGET member.";
  }
  seed();
  header();
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "questions") initQuestions();
  if (page === "news") initNews();
  if (page === "members") initMembers();
  if (page === "login") initLogin();
})();
