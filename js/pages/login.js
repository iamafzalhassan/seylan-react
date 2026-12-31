const passwordForm = $("#password-form");
const questionForm = $("#question-form");

const showQuestion = (on) => {
  $("#step-password").hidden = on;
  passwordForm.hidden = on;
  $("#step-question").hidden = !on;
  questionForm.hidden = !on;
  $(on ? "#answer" : "#user").focus();
};

passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (await busy(event)) showQuestion(true);
});

questionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (await busy(event)) location.href = "pages/dashboard.html";
});

$("#back").addEventListener("click", () => showQuestion(false));

const INFO = { details: ["Have your details changed?", "<p>Banks must review customer information from time to time. If your address, contact numbers or business details have changed, visit your branch with valid documents.</p><p>Your personal data is handled under the Personal Data Protection Act, No. 9 of 2022.</p><p>Already updated them? There’s nothing more to do.</p>"], about: ["About this site", "<p>This is a personal redesign of an internet banking site, made to practise design. It isn’t run by Seylan Bank PLC, and it can’t reach any real account.</p><p>The bank’s own site is <a class=\"link\" href=\"https://www.seylan.lk\">seylan.lk</a>.</p>"], contact: ["Contact the bank", "<p>These are Seylan Bank’s own details.</p><p>Call centre: <a class=\"link\" href=\"tel:+94112008888\">011 2 00 88 88</a></p><p>Email: <a class=\"link\" href=\"mailto:info@seylan.lk\">info@seylan.lk</a></p><p>Seylan Towers, 90 Galle Road, Colombo 3</p>"], terms: ["Terms of this demo", "<p>Everything here is made up, and no real money moves.</p><p>What you type stays in this browser tab and is cleared when you sign out. Please don’t enter real bank details.</p>"] };
const infoBox = document.createElement("dialog");
infoBox.className = "info-box";
document.body.append(infoBox);
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-info]");
  if (link) {
    const [title, text] = INFO[link.dataset.info];
    infoBox.innerHTML = `<h2>${title}</h2>${text}<div class="form-actions"><button class="btn" type="button" data-shut>Close</button></div>`;
    infoBox.setAttribute("aria-label", title);
    infoBox.showModal();
  }
  if (event.target === infoBox || event.target.closest("[data-shut]")) infoBox.close();
});
