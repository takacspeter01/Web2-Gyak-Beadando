const ctx = document.getElementById("notebookChart");

const labels = JSON.parse(ctx.dataset.labels);
const adatok = JSON.parse(ctx.dataset.adatok);

new Chart(ctx, {
    type: "bar",

    data: {
        labels: labels,
        datasets: [{
            label: "Notebookmodellek száma",
            data: adatok,
            backgroundColor: "rgba(54, 162, 235, 0.6)",
            borderColor: "rgb(54, 162, 235)",
            borderWidth: 1,
            borderRadius: 4
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                labels: {
                    color: "#ffffff"
                }
            }
        },

        scales: {
            x: {
                ticks: {
                    color: "#ffffff"
                },
                grid: {
                    color: "rgba(255,255,255,0.1)"
                }
            },

            y: {
                beginAtZero: true,
                ticks: {
                    color: "#ffffff",
                    precision: 0
                },
                grid: {
                    color: "rgba(255,255,255,0.1)"
                }
            }
        }
    }
});
