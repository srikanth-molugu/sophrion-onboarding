document.addEventListener('DOMContentLoaded', () => {
  // Pages
  const landingPage = document.getElementById('landing-page');
  const checklistPage = document.getElementById('checklist-page');
  const internFormPage = document.getElementById('intern-form-page');
  const adminLoginPage = document.getElementById('admin-login-page');
  const adminDashboard = document.getElementById('admin-dashboard');

  // Controls
  const adminLoginBtn = document.getElementById('admin-login');
  const startOnboardingBtn = document.getElementById('start-onboarding');
  const adminLoginForm = document.getElementById('admin-login-form');
  const loginError = document.getElementById('login-error');
  const tableBody = document.querySelector('#submissions-table tbody');
  const adminLogoutBtn = document.getElementById('admin-logout');

  // Checklist
  const checklistForm = document.getElementById('onboardingChecklist');
  const proceedBtn = document.getElementById('proceed-to-form');

  // Intern form
  const form = document.getElementById('onboarding-form');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');
  const formSteps = document.querySelectorAll('.form-step');
  let currentStep = 0;

  // Show a single page
  function showPage(pageEl) {
    [landingPage, checklistPage, internFormPage, adminLoginPage, adminDashboard].forEach(p => p.classList.add('hidden'));
    pageEl.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  // Show a single form step
  function showStep(index) {
    formSteps.forEach((step, i) => step.classList.toggle('form-step-active', i === index));
    prevBtn.disabled = (index === 0);
    if (index === formSteps.length - 1) {
      nextBtn.classList.add('hidden');
      submitBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.remove('hidden');
      submitBtn.classList.add('hidden');
    }
  }

  // Landing → Checklist
  startOnboardingBtn.addEventListener('click', () => {
    showPage(checklistPage);
    // Initially hide proceed button
    proceedBtn.classList.add('hidden');
  });

  // Enable Proceed button when all checklist items are checked
  checklistForm.addEventListener('change', () => {
    const total = checklistForm.querySelectorAll('input[type="checkbox"]').length;
    const checked = checklistForm.querySelectorAll('input[type="checkbox"]:checked').length;
    proceedBtn.classList.toggle('hidden', checked !== total);
  });

  // Proceed to form
  proceedBtn.addEventListener('click', () => {
    showPage(internFormPage);
    showStep(0);
  });

  // Admin login
  adminLoginBtn.addEventListener('click', () => showPage(adminLoginPage));

  adminLoginForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    if (email === "admin@sophrion.com" && password === "admin123") {
      loginError.classList.add('hidden');
      showPage(adminDashboard);
      loadSubmissions();
    } else {
      loginError.classList.remove('hidden');
    }
  });

  // Load dashboard
  function loadSubmissions() {
    tableBody.innerHTML = "";
    const submissions = JSON.parse(localStorage.getItem('intern_submissions') || '[]');
    submissions.forEach((s, index) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${s.fullName || '-'}</td>
        <td>${s.email || '-'}</td>
        <td>${s.phone || '-'}</td>
        <td>${s.dob || '-'}</td>
        <td>${s.institution || '-'}</td>
        <td>${s.degree || '-'}</td>
        <td>${s.gradYear || '-'}</td>
        <td>${s.experience || '-'}</td>
        <td>${s.skills || '-'}</td>
        <td>${s.emergencyName || '-'} (${s.emergencyRelation || '-'})<br>${s.emergencyPhone || '-'}</td>
        <td>${s.photoLink ? `<a href="${s.photoLink}" target="_blank">View</a>` : '-'}</td>
        <td>${s.govIdLink ? `<a href="${s.govIdLink}" target="_blank">View</a>` : '-'}</td>
        <td>${s.panLink ? `<a href="${s.panLink}" target="_blank">View</a>` : '-'}</td>
        <td>${s.eduCertLink ? `<a href="${s.eduCertLink}" target="_blank">View</a>` : '-'}</td>
        <td>${s.status || 'Pending'}</td>
        <td>
          <select data-index="${index}">
            <option value="Pending" ${s.status==="Pending"?"selected":""}>Pending</option>
            <option value="Approved" ${s.status==="Approved"?"selected":""}>Approved</option>
            <option value="Rejected" ${s.status==="Rejected"?"selected":""}>Rejected</option>
          </select>
        </td>
      `;
      tableBody.appendChild(row);
    });
  }

  tableBody.addEventListener('change', e => {
    if (e.target.tagName === "SELECT") {
      const submissions = JSON.parse(localStorage.getItem('intern_submissions') || '[]');
      const idx = e.target.getAttribute("data-index");
      submissions[idx].status = e.target.value;
      localStorage.setItem('intern_submissions', JSON.stringify(submissions));
      loadSubmissions();
    }
  });

  // Logout
  adminLogoutBtn.addEventListener('click', () => showPage(landingPage));

  // Step nav
  prevBtn.addEventListener('click', () => {
    if (currentStep > 0) { currentStep--; showStep(currentStep); }
  });
  nextBtn.addEventListener('click', () => { if (validateStep(currentStep)) { currentStep++; showStep(currentStep); } });

  // Validation
  function validateStep(stepIndex) {
    const inputs = formSteps[stepIndex].querySelectorAll('input,textarea');
    for (let input of inputs) {
      if (input.hasAttribute('required') && !input.value.trim()) {
        alert(`Please fill ${input.previousElementSibling?.textContent || 'all required fields'}.`);
        input.focus();
        return false;
      }
    }
    if (stepIndex === 0) { // DOB check
      const dobVal = document.getElementById('dob').value;
      if (dobVal) {
        const birthDate = new Date(dobVal);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; }
        if (age < 16) {
          alert("Intern must be at least 16 years old.");
          return false;
        }
      }
    }
    return true;
  }

  // Submit form
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    const formData = {};
    form.querySelectorAll('input, textarea').forEach(el => {
      if (el.name) formData[el.name] = el.value.trim();
    });

    let submissions = JSON.parse(localStorage.getItem('intern_submissions') || '[]');
    formData.id = 'id_' + Date.now();
    formData.status = 'Pending';
    formData.date = new Date().toLocaleDateString();
    submissions.push(formData);
    localStorage.setItem('intern_submissions', JSON.stringify(submissions));

    document.getElementById('success-toast').classList.remove('hidden');
    setTimeout(() => document.getElementById('success-toast').classList.add('hidden'), 3000);

    form.reset();
    currentStep = 0;
    showStep(currentStep);
    showPage(landingPage);
  });

  // Init
  showPage(landingPage);
});
