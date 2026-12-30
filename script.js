// SMARTSPEND - EXPENSE TRACKER

// Load saved transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [
    {
        id: 1,
        name: "Grocery Shopping",
        category: "Food",
        date: "30 Dec 2026",
        amount: 1500,
        type: "expense"
    },
    {
        id: 2,
        name: "Monthly Salary",
        category: "Income",
        date: "28 Dec 2026",
        amount: 25000,
        type: "income"
    },
    {
        id: 3,
        name: "Electricity Bill",
        category: "Utilities",
        date: "25 Dec 2026",
        amount: 1200,
        type: "expense"
    }
];

const form = document.getElementById("expenseForm");


// SAVE DATA
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// UPDATE DASHBOARD
function updateDashboard() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    document.querySelector(".primary-card h3").textContent =
        "₹" + balance.toLocaleString("en-IN");

    document.querySelectorAll(".summary-card h3")[1].textContent =
        "₹" + income.toLocaleString("en-IN");

    document.querySelectorAll(".summary-card h3")[2].textContent =
        "₹" + expenses.toLocaleString("en-IN");

    const tbody = document.getElementById("transactionsBody");

    tbody.innerHTML = "";

    transactions.forEach(t => {

        const row = document.createElement("tr");

        const values = [
            t.name,
            t.category,
            t.date,
            (t.type === "income" ? "+" : "-") +
            "₹" + t.amount.toLocaleString("en-IN")
        ];

        values.forEach((value, index) => {

            const td = document.createElement("td");

            td.textContent = value;

            if (index === 3) {
                td.className = t.type === "income"
                    ? "text-success"
                    : "text-danger";
            }

            row.appendChild(td);

        });

        const action = document.createElement("td");

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "btn btn-danger btn-sm";

        deleteBtn.onclick = () => deleteTransaction(t.id);

        action.appendChild(deleteBtn);

        row.appendChild(action);

        tbody.appendChild(row);

    });

}


// ADD TRANSACTION
form.addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("expenseName").value.trim();

    const amount = Number(document.getElementById("expenseAmount").value);

    const category = document.getElementById("expenseCategory").value;

    const type = document.getElementById("expenseType").value;

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details.");
        return;
    }

    const newTransaction = {

        id: Date.now(),
        name: name,
        amount: amount,
        category: category,
        type: type,

        date: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })

    };

    transactions.unshift(newTransaction);

    saveData();

    updateDashboard();

    updateCharts();

    form.reset();

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("expenseModal")
    ).hide();

    alert("Transaction saved successfully!");

});


// DELETE TRANSACTION
function deleteTransaction(id) {

    if (confirm("Delete this transaction?")) {

        transactions = transactions.filter(t => t.id !== id);

        saveData();

        updateDashboard();

        updateCharts();

    }

}


// ANALYTICS CHARTS

let expenseChart = null;
let categoryChart = null;

function updateCharts() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "bar",

            data: {
                labels: ["Income", "Expenses"],

                datasets: [{
                    data: [income, expenses],
                    backgroundColor: ["#27ae60", "#7060ed"],
                    borderRadius: 8
                }]
            },

            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        }
    );


    const categories = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            categories[t.category] =
                (categories[t.category] || 0) + t.amount;

        });

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",

            data: {
                labels: Object.keys(categories),

                datasets: [{
                    data: Object.values(categories),

                    backgroundColor: [
                        "#7060ed",
                        "#27ae60",
                        "#f39c12",
                        "#e74c3c",
                        "#3498db",
                        "#9b59b6"
                    ]
                }]
            },

            options: {
                responsive: true
            }
        }
    );

}


// INITIALIZE APPLICATION

saveData();

updateDashboard();

updateCharts();