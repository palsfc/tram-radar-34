// 1. HIỂN THỊ NGÀY GIỜ NGAY LẬP TỨC
const days = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const now = new Date();
document.getElementById("currentDate").textContent =
  "🕒 " + days[now.getDay()] + ", ngày " + now.getDate() + " tháng " + (now.getMonth() + 1) + ", " + now.getFullYear();

// 2. CÁC HÀM ĐIỀU KHIỂN GIAO DIỆN & MODAL
let authMode = "login";
let currentFilterCat = "ALL";
let allApprovedArticles = [];
let currentUser = null;
let currentProfile = null;

function openAuthModal() {
  document.getElementById("authModal").classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById("tabLoginBtn").classList.toggle("active", mode === "login");
  document.getElementById("tabRegBtn").classList.toggle("active", mode === "register");
  document.getElementById("registerFields").style.display = mode === "register" ? "block" : "none";
  document.getElementById("authSubmitBtn").textContent = mode === "login" ? "Đăng nhập" : "Đăng ký tài khoản";
}

function setActiveNav(el) {
  document.querySelectorAll(".nav-item").forEach(function(item) {
    item.classList.remove("active");
  });
  if (el) el.classList.add("active");
}

function handleParentDropdownClick(event, cat, navEl) {
  event.preventDefault();
  showArticlesView(cat, navEl);
}

// 3. DANH MỤC 4 VĂN BẢN & MÃ QR
const documents = [
  {
    code: "QĐ 5777/QĐ-BQP",
    title: "Quyết định 5777 về Ban hành Bộ quy tắc ứng xử trong Quân đội nhân dân Việt Nam",
    file: "pdf/qd-5777.pdf"
    guestAllowed: false
  },
  {
    code: "CÔNG VĂN 3605",
    title: "Về việc tăng cường công tác giáo dục chính trị, quản lý tư tưởng, kỷ luật và...",
    file: "pdf/cv-3605.pdf"
    guestAllowed: false
  },
  {
    code: "CÔNG VĂN 3605 PL01",
    title: "Nội dung quy trình tiến hành công tác quản lý tư tưởng quân nhân theo quy chế 775 của TCCT",
    file: "pdf/cv-3605-pl01.pdf"
    guestAllowed: true
  },
  {
    code: "CÔNG VĂN 3605 PL02",
    title: "Một số tình huống tư tưởng thường hay nảy sinh và gợi ý biện pháp xử lý",
    file: "pdf/cv-3605-pl02.pdf"
    guestAllowed: true
  }
];

const baseUrl = new URL("./", window.location.href).href;
const grid = document.getElementById("docGrid");

function renderDocs(filterText) {
  filterText = filterText || "";
  grid.innerHTML = "";
  const keyword = filterText.trim().toLowerCase();
  function canAccessDoc(doc) {
    return Boolean(currentUser) || Boolean(doc.guestAllowed);
  }
  
  function renderDocs(filterText) {
    filterText = filterText || "";
    grid.innerHTML = "";
    const keyword = filterText.trim().toLowerCase();
  
    documents.forEach(function(doc, index) {
      if (keyword && doc.title.toLowerCase().indexOf(keyword) === -1 && doc.code.toLowerCase().indexOf(keyword) === -1) {
        return;
      }
  
      const allowed = canAccessDoc(doc);
      const pdfUrl = new URL(doc.file, baseUrl).href;
      const card = document.createElement("div");
      card.className = "doc-card";
  
      card.innerHTML =
        '<div class="doc-code">' + doc.code + '</div>' +
        '<div class="doc-name">' + doc.title + '</div>' +
        (allowed
          ? '<div class="qr-wrapper" id="qr-container-' + index + '"></div>' +
            '<div class="btn-group">' +
              '<a class="btn btn-view" href="' + pdfUrl + '" target="_blank" rel="noopener">Xem văn bản</a>' +
              '<button type="button" class="btn btn-dl" onclick="downloadQR(' + index + ', \'' + doc.code + '\')">Tải mã QR</button>' +
            '</div>'
          : '<div class="qr-wrapper" style="color:#991b1b; font-size:12.5px; font-weight:700;">🔒 Chỉ tài khoản thành viên đã đăng nhập</div>' +
            '<div class="btn-group">' +
              '<button type="button" class="btn btn-view" onclick="openAuthModal()">Đăng nhập để xem</button>' +
            '</div>');
      grid.appendChild(card);
  
      if (allowed && window.QRCode) {
        new QRCode(document.getElementById("qr-container-" + index), {
          text: pdfUrl,
          width: 150,
          height: 150,
          colorDark: "#111827",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.M
        });
      }
    });
  }
  
  function downloadQR(index, code) {
    const doc = documents[index];
    if (!doc || !canAccessDoc(doc)) {
      alert("Vui lòng đăng nhập tài khoản thành viên để tải mã QR của văn bản này!");
      openAuthModal();
      return;
    }
    // ... giữ nguyên phần xuất canvas & tải PNG cũ của em ...
  }
  documents.forEach(function(doc, index) {
    if (keyword && doc.title.toLowerCase().indexOf(keyword) === -1 && doc.code.toLowerCase().indexOf(keyword) === -1) {
      return;
    }

    const pdfUrl = new URL(doc.file, baseUrl).href;
    const card = document.createElement("div");
    card.className = "doc-card";
    card.innerHTML =
      '<div class="doc-code">' + doc.code + '</div>' +
      '<div class="doc-name">' + doc.title + '</div>' +
      '<div class="qr-wrapper" id="qr-container-' + index + '"></div>' +
      '<div class="btn-group">' +
        '<a class="btn btn-view" href="' + pdfUrl + '" target="_blank" rel="noopener">Xem văn bản</a>' +
        '<button type="button" class="btn btn-dl" onclick="downloadQR(' + index + ', \'' + doc.code + '\')">Tải mã QR</button>' +
      '</div>';
    grid.appendChild(card);

    if (window.QRCode) {
      new QRCode(document.getElementById("qr-container-" + index), {
        text: pdfUrl,
        width: 150,
        height: 150,
        colorDark: "#111827",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  });
}

function downloadQR(index, code) {
  const container = document.getElementById("qr-container-" + index);
  if (!container) return;

  const img = container.querySelector("img");
  const canvas = container.querySelector("canvas");
  const source = (img && img.src) ? img : canvas;
  if (!source) return;

  const padding = 24;
  const width = source.naturalWidth || source.width || 256;
  const height = source.naturalHeight || source.height || 256;

  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = width + padding * 2;
  exportCanvas.height = height + padding * 2;

  const ctx = exportCanvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  ctx.drawImage(source, padding, padding, width, height);

  const fileName = "QR_" + code.replace(/[^a-zA-Z0-9]/g, "_") + ".png";

  exportCanvas.toBlob(function(blob) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
  }, "image/png");
}

function showDocsView(navEl) {
  setActiveNav(navEl);
  document.getElementById("articleSection").style.display = "none";
  document.getElementById("docsSection").style.display = "block";
  document.getElementById("tickerMessage").textContent =
    "Quét mã QR bằng camera điện thoại để xem trực tiếp nội dung từng văn bản PDF";
  renderDocs(document.getElementById("searchInput").value);
}

function showArticlesView(cat, navEl) {
  setActiveNav(navEl);
  document.getElementById("docsSection").style.display = "none";
  document.getElementById("articleSection").style.display = "block";
  document.getElementById("tickerMessage").textContent =
    "Chào mừng đồng chí đến với Cổng thông tin điện tử Trạm Radar 34";
  filterCategory(cat);
}

document.getElementById("searchInput").addEventListener("input", function(e) {
  renderDocs(e.target.value);
});

// 4. KẾT NỐI SUPABASE
const SUPABASE_URL = "https://vmqefwwdhgwcadesbyeh.supabase.co";
const SUPABASE_KEY = "sb_publishable_czeXfO7fvxdK-lSk1A3bdw_-iqn6zhp";
let sb = null;

try {
  if (window.supabase && typeof window.supabase.createClient === "function") {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (e) {
  console.error("Supabase init error:", e);
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  if (!sb) {
    alert("Không tải được thư viện Supabase. Vui lòng kiểm tra kết nối mạng!");
    return;
  }

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const btn = document.getElementById("authSubmitBtn");
  const oldText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Đang xử lý...";

  try {
    if (authMode === "register") {
      const fullName = document.getElementById("regName").value.trim();
      const unitInfo = document.getElementById("regUnit").value.trim();
      if (!fullName) {
        alert("Vui lòng nhập Họ và tên (kèm cấp bậc)!");
        return;
      }

      const res = await sb.auth.signUp({
        email: email,
        password: password,
        options: { data: { full_name: fullName, unit_info: unitInfo } }
      });

      if (res.error) {
        alert("Lỗi đăng ký: " + res.error.message);
        return;
      }

      alert("Đăng ký tài khoản thành công!");
      closeModal("authModal");
    } else {
      const res = await sb.auth.signInWithPassword({ email: email, password: password });
      if (res.error) {
        alert("Đăng nhập không thành công: " + res.error.message);
        return;
      }
      closeModal("authModal");
    }
    await checkSession();
  } catch (err) {
    alert("Lỗi kết nối: " + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = oldText;
  }
}

async function handleLogout() {
  if (sb) await sb.auth.signOut();
  currentUser = null;
  currentProfile = null;
  closeModal("accountsModal");
  closeModal("adminModal");
  closeModal("writeModal");
  renderAuthBar();
}

async function checkSession() {
  if (!sb) {
    document.getElementById("articleList").innerHTML =
      '<p style="padding:18px 0; color:#6b7280; text-align:center;">Chưa có bài viết nào được duyệt đăng trong chuyên mục này.</p>';
    return;
  }

  try {
    const sessionRes = await sb.auth.getSession();
    const session = sessionRes.data ? sessionRes.data.session : null;

    if (session && session.user) {
      currentUser = session.user;
      const profRes = await sb.from("profiles").select("*").eq("id", currentUser.id).single();
      currentProfile = profRes.data || {
        full_name: (currentUser.user_metadata && currentUser.user_metadata.full_name) || currentUser.email,
        unit_info: (currentUser.user_metadata && currentUser.user_metadata.unit_info) || "",
        role: "member"
      };
    } else {
      currentUser = null;
      currentProfile = null;
    }
    await renderAuthBar();
    if (document.getElementById("docsSection").style.display !== "none") {
      renderDocs(document.getElementById("searchInput").value);
    }
    await loadApprovedArticles();
  } catch (err) {
    console.error("Session check error:", err);
    document.getElementById("articleList").innerHTML =
      '<p style="padding:18px 0; color:#6b7280; text-align:center;">Chưa có bài viết nào được duyệt đăng trong chuyên mục này.</p>';
  }
}

async function renderAuthBar() {
  const bar = document.getElementById("authControls");
  if (!currentUser || !currentProfile) {
    bar.innerHTML = '<button type="button" class="btn-sm btn-login" onclick="openAuthModal()">Đăng nhập / Đăng ký</button>';
    return;
  }

  let adminButtons = "";
  if (currentProfile.role === "admin") {
    const countRes = await sb.from("articles").select("*", { count: "exact", head: true }).eq("status", "pending");
    adminButtons =
      '<button type="button" class="btn-sm btn-admin" onclick="openAdminModal()">🛡️ Duyệt bài (' + (countRes.count || 0) + ')</button>' +
      '<button type="button" class="btn-sm btn-login" onclick="openAccountsModal()">👥 Quản lý tài khoản</button>';
  }

  bar.innerHTML =
    '<span style="font-weight:700; color:#155da2; font-size:12.5px;">👤 ' + currentProfile.full_name + (currentProfile.role === "admin" ? " (Quản trị)" : "") + '</span>' +
    '<button type="button" class="btn-sm btn-write" onclick="openWriteModal()">✍️ Gửi bài viết</button>' +
    adminButtons +
    '<button type="button" class="btn-sm btn-logout" onclick="handleLogout()">Thoát</button>';
}

async function openAccountsModal() {
  if (!currentProfile || currentProfile.role !== "admin") {
    alert("Chỉ tài khoản Quản trị (admin) mới có quyền xem danh sách tài khoản!");
    return;
  }
  document.getElementById("accountsModal").classList.add("open");
  await loadAccountsList();
}

async function loadAccountsList() {
  const statusEl = document.getElementById("accountsStatus");
  const tbody = document.getElementById("accountsTableBody");
  if (!statusEl || !tbody) return;

  statusEl.textContent = "Đang tải danh sách tài khoản từ Supabase...";
  tbody.innerHTML = "";

  if (!sb) {
    statusEl.textContent = "Chưa kết nối được Supabase.";
    return;
  }

  const res = await sb
    .from("profiles")
    .select("id, email, full_name, unit_info, role, created_at")
    .order("created_at", { ascending: true });

  if (res.error) {
    statusEl.textContent = "Không tải được danh sách: " + res.error.message;
    return;
  }

  const rows = res.data || [];
  if (rows.length === 0) {
    statusEl.textContent = "Chưa có tài khoản nào trong bảng profiles.";
    return;
  }

  statusEl.textContent = "Tổng số tài khoản: " + rows.length;

  tbody.innerHTML = rows.map(function(u, idx) {
    const createdText = u.created_at ? new Date(u.created_at).toLocaleString("vi-VN") : "-";
    const roleBadge = u.role === "admin"
      ? '<span class="status-pill status-approved">admin</span>'
      : '<span class="status-pill status-pending">' + (u.role || "member") + '</span>';

    return '<tr>' +
      '<td style="border:1px solid #cbd5e1; padding:8px;">' + (idx + 1) + '</td>' +
      '<td style="border:1px solid #cbd5e1; padding:8px; font-weight:600;">' + (u.full_name || "-") + '</td>' +
      '<td style="border:1px solid #cbd5e1; padding:8px;">' + (u.email || "-") + '</td>' +
      '<td style="border:1px solid #cbd5e1; padding:8px;">' + (u.unit_info || "-") + '</td>' +
      '<td style="border:1px solid #cbd5e1; padding:8px;">' + roleBadge + '</td>' +
      '<td style="border:1px solid #cbd5e1; padding:8px;">' + createdText + '</td>' +
    '</tr>';
  }).join("");
}

async function openWriteModal() {
  document.getElementById("writeModal").classList.add("open");
  await loadMyArticles();
}

async function handleArticleSubmit(e) {
  e.preventDefault();
  if (!currentUser || !currentProfile) {
    alert("Vui lòng đăng nhập lại!");
    return;
  }

  const btn = document.getElementById("artSubmitBtn");
  btn.disabled = true;
  btn.textContent = "Đang gửi bài...";

  try {
    let imageUrl = "";
    const fileInput = document.getElementById("artImage");
    if (fileInput.files.length > 0) {
      const file = fileInput.files[0];
      const fileName = Date.now() + "_" + file.name.replace(/[^a-zA-Z0-9.]/g, "_");
      const upRes = await sb.storage.from("article-images").upload(fileName, file);
      if (upRes.error) {
        alert("Lỗi tải ảnh: " + upRes.error.message);
        return;
      }
      const pubRes = sb.storage.from("article-images").getPublicUrl(fileName);
      imageUrl = pubRes.data.publicUrl;
    }

    const title = document.getElementById("artTitle").value.trim();
    const category = document.getElementById("artCategory").value;
    const summary = document.getElementById("artSummary").value.trim();
    const content = document.getElementById("artContent").value.trim();

    const insRes = await sb.from("articles").insert([{
      title: title,
      category: category,
      summary: summary || content.slice(0, 180) + "...",
      content: content,
      image_url: imageUrl,
      author_id: currentUser.id,
      author_name: currentProfile.full_name + (currentProfile.unit_info ? " - " + currentProfile.unit_info : ""),
      status: "pending"
    }]);

    if (insRes.error) {
      alert("Lỗi gửi bài: " + insRes.error.message);
      return;
    }

    alert("Đã gửi bài thành công! Bài viết đang ở trạng thái Chờ Quản trị duyệt.");
    document.getElementById("articleForm").reset();
    await loadMyArticles();
    await renderAuthBar();
  } finally {
    btn.disabled = false;
    btn.textContent = "Gửi bài lên Ban biên tập";
  }
}

async function loadMyArticles() {
  const box = document.getElementById("myArticlesList");
  const res = await sb.from("articles").select("*").eq("author_id", currentUser.id).order("created_at", { ascending: false });
  const data = res.data;
  if (!data || data.length === 0) {
    box.innerHTML = '<p style="color:#64748b; font-size:13px;">Bạn chưa gửi bài viết nào.</p>';
    return;
  }
  box.innerHTML = data.map(function(a) {
    const stLabel = a.status === "approved" ? '<span class="status-pill status-approved">✅ Đã đăng</span>'
      : a.status === "rejected" ? '<span class="status-pill status-rejected">❌ Từ chối</span>'
      : '<span class="status-pill status-pending">⏳ Chờ duyệt</span>';
    return '<div style="padding:8px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
      '<span style="font-size:13.5px; font-weight:600;">' + a.title + '</span>' + stLabel + '</div>';
  }).join("");
}

async function openAdminModal() {
  document.getElementById("adminModal").classList.add("open");
  await loadAdminArticles();
}

async function loadAdminArticles() {
  const box = document.getElementById("adminArticlesList");
  const res = await sb.from("articles").select("*").order("created_at", { ascending: false });
  if (res.error) {
    box.innerHTML = "Lỗi tải dữ liệu: " + res.error.message;
    return;
  }
  const data = res.data;
  if (!data || data.length === 0) {
    box.innerHTML = "<p>Chưa có bài viết nào trong hệ thống.</p>";
    return;
  }

  box.innerHTML = data.map(function(a) {
    const stLabel = a.status === "approved" ? '<span class="status-pill status-approved">✅ Đã duyệt đăng</span>'
      : a.status === "rejected" ? '<span class="status-pill status-rejected">❌ Đã từ chối</span>'
      : '<span class="status-pill status-pending">⏳ Chờ duyệt</span>';
    return '<div class="admin-card">' +
      '<div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;"><strong>' + a.title + '</strong>' + stLabel + '</div>' +
      '<div style="font-size:12px; color:#64748b; margin-bottom:8px;">Tác giả: <b>' + a.author_name + '</b> | Chuyên mục: <b>' + a.category + '</b> | Ngày gửi: ' + new Date(a.created_at).toLocaleDateString("vi-VN") + '</div>' +
      (a.image_url ? '<img src="' + a.image_url + '" style="max-height:140px; border-radius:4px; margin-bottom:8px; display:block;" />' : '') +
      '<p style="font-size:13px; color:#334155; margin-bottom:10px; white-space:pre-line;">' + a.content + '</p>' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
        (a.status !== "approved" ? '<button type="button" class="btn-sm btn-write" onclick="updateArticleStatus(\'' + a.id + '\', \'approved\')">✅ Duyệt đăng lên web</button>' : '') +
        (a.status === "pending" ? '<button type="button" class="btn-sm btn-logout" onclick="updateArticleStatus(\'' + a.id + '\', \'rejected\')">Từ chối</button>' : '') +
        '<button type="button" class="btn-sm btn-admin" onclick="deleteArticle(\'' + a.id + '\')">🗑️ Xóa bài</button>' +
      '</div></div>';
  }).join("");
}

async function updateArticleStatus(id, newStatus) {
  const res = await sb.from("articles").update({ status: newStatus }).eq("id", id);
  if (res.error) return alert("Lỗi cập nhật: " + res.error.message);
  await loadAdminArticles();
  await loadApprovedArticles();
  await renderAuthBar();
}

async function deleteArticle(id) {
  if (!confirm("Bạn có chắc muốn xóa vĩnh viễn bài viết này?")) return;
  const res = await sb.from("articles").delete().eq("id", id);
  if (res.error) return alert("Lỗi xóa bài: " + res.error.message);
  await loadAdminArticles();
  await loadApprovedArticles();
  await renderAuthBar();
}

async function loadApprovedArticles() {
  const res = await sb.from("articles").select("*").eq("status", "approved").order("created_at", { ascending: false });
  allApprovedArticles = res.data || [];
  renderArticles();
}

function filterCategory(cat) {
  currentFilterCat = cat;
  document.getElementById("articleSectionHeading").textContent =
    cat === "ALL" ? "TIN HOẠT ĐỘNG & BẢO VỆ NỀN TẢNG TƯ TƯỞNG CỦA ĐẢNG" : cat.toUpperCase();
  document.getElementById("resetCatBtn").style.display = cat === "ALL" ? "none" : "inline-block";
  renderArticles();
}

function renderArticles() {
  const listEl = document.getElementById("articleList");
  const filtered = currentFilterCat === "ALL"
    ? allApprovedArticles
    : allApprovedArticles.filter(function(a) { return a.category === currentFilterCat; });

  if (filtered.length === 0) {
    listEl.innerHTML = '<p style="padding:18px 0; color:#6b7280; text-align:center;">Chưa có bài viết nào được duyệt đăng trong chuyên mục này.</p>';
    return;
  }

  listEl.innerHTML = filtered.map(function(a) {
    return '<article class="article-item">' +
      '<div class="article-thumb" onclick="openReadModal(\'' + a.id + '\')">' +
        '<img src="' + (a.image_url || "trong-dong.jpg") + '" alt="' + a.title + '" />' +
      '</div>' +
      '<div class="article-body">' +
        '<div class="article-title" onclick="openReadModal(\'' + a.id + '\')">' + a.title + '</div>' +
        '<div class="article-meta">📅 ' + new Date(a.created_at).toLocaleDateString("vi-VN") + ' • ✍️ ' + a.author_name + ' • 📂 ' + a.category + '</div>' +
        '<p class="article-summary">Tóm tắt: ' + (a.summary || "") + '</p>' +
      '</div></article>';
  }).join("");
}

function openReadModal(id) {
  const art = allApprovedArticles.find(function(x) { return x.id === id; });
  if (!art) return;
  document.getElementById("readCategory").textContent = art.category;
  document.getElementById("readTitle").textContent = art.title;
  document.getElementById("readMeta").textContent =
    "Đăng ngày " + new Date(art.created_at).toLocaleDateString("vi-VN") + " | Tác giả: " + art.author_name;
  if (art.image_url) {
    document.getElementById("readImgWrap").style.display = "block";
    document.getElementById("readImg").src = art.image_url;
  } else {
    document.getElementById("readImgWrap").style.display = "none";
  }
  document.getElementById("readContent").textContent = art.content;
  document.getElementById("readModal").classList.add("open");
}

// Chạy kiểm tra phiên đăng nhập & tải bài viết
checkSession();