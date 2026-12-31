stepForm($("#recover-form"), (value) => ({ user: value("user") ? "" : "Enter your user ID." }));
