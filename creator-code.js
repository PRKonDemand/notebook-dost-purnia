// Creator code field (separate file): optional code so orders through a
// creator can be identified in the admin panel. The code is appended to
// the details field on submit, so the backend/admin need no change.
(function () {
  var form = document.getElementById("requestForm");
  if (!form) return;
  var social = form.querySelector('input[name="social"]');
  if (!social) return;
  var label = document.createElement("label");
  label.textContent = "Creator code (agar kisi ke kehne par order kar rahe ho)";
  var input = document.createElement("input");
  input.name = "creatorCode";
  input.placeholder = "Jaise: CHANDANI";
  input.autocomplete = "off";
  label.appendChild(input);
  social.closest("label").after(label);
  form.addEventListener("submit", function () {
    var code = input.value.trim().toUpperCase();
    if (!code) return;
    var details = form.querySelector('textarea[name="details"]');
    if (details && details.value.indexOf("[Creator Code:") === -1) {
      details.value = (details.value ? details.value + "\n" : "") + "[Creator Code: " + code + "]";
    }
  }, true);
})();
