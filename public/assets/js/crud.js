const deleteForms = document.querySelectorAll(".delete-form");

deleteForms.forEach(form => {
    form.addEventListener("submit", event => {
        const megerosites = confirm(
            "Biztosan törölni szeretné ezt a notebookot?"
        );

        if (!megerosites) {
            event.preventDefault();
        }
    });
});