/* ==========================================
   ARMT OPERATIONS CENTER
   app.js
========================================== */

const API_URL =
"https://script.google.com/macros/s/AKfycbxMWjYja5QsdbzRHK7cFqIdFWX6FvtHDQJeiUIxOrjn/exec";

let rawData = [];
let filteredData = [];

let trendChart = null;
let stationChart = null;
let sessionChart = null;
let directionChart = null;

/* ==========================================
   STARTUP
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializeNavigation();

    loadData();

    document
        .getElementById("applyFilters")
        .addEventListener("click", applyFilters);

    setInterval(loadData, 60000);
});

/* ==========================================
   NAVIGATION
========================================== */

function initializeNavigation() {

    const buttons =
        document.querySelectorAll(".nav");

    buttons.forEach(btn => {

        btn.addEventListener("click", () => {

            buttons.forEach(x =>
                x.classList.remove("active"));

            btn.classList.add("active");

            const page =
                btn.dataset.page;

            document
                .querySelectorAll(".page")
                .forEach(p =>
                    p.classList.remove("active"));

            document
                .getElementById(page)
                .classList.add("active");

        });

    });

}

/* ==========================================
   LOAD DATA
========================================== */

async function loadData() {

    try {

        const response =
            await fetch(API_URL);

        rawData =
            await response.json();

        normalizeData();

        populateFilters();

        applyFilters();

    }

    catch(error) {

        console.error(error);

        alert(
            "Failed to load data."
        );

    }

}

/* ==========================================
   NORMALIZATION
========================================== */

function normalizeData() {

    rawData = rawData.map(row => ({

        date:
            row.Date || "",

        session:
            row.Session || "",

        timestamp:
            row.Timestamp || "",

        train:
            row["Train ID"] || "",

        station:
            row.Station || "",

        direction:
            row.Direction || "",

        entering:
            Number(row.Entering || 0),

        dropping:
            Number(row.Dropping || 0)

    }));

}

/* ==========================================
   FILTERS
========================================== */

function populateFilters() {

    populateStationFilter();

    populateTrainFilter();

    populateSessionFilter();

}

function populateStationFilter() {

    const select =
        document.getElementById(
            "stationFilter"
        );

    const current =
        select.value;

    const stations =
        [...new Set(
            rawData.map(x => x.station)
        )];

    select.innerHTML =
        `<option value="">
            All Stations
        </option>`;

    stations.forEach(station => {

        select.innerHTML +=
        `<option value="${station}">
            ${station}
        </option>`;

    });

    select.value = current;
}

function populateTrainFilter() {

    const select =
        document.getElementById(
            "trainFilter"
        );

    const current =
        select.value;

    const trains =
        [...new Set(
            rawData.map(x => x.train)
        )];

    select.innerHTML =
        `<option value="">
            All Trains
        </option>`;

    trains.forEach(train => {

        select.innerHTML +=
        `<option value="${train}">
            ${train}
        </option>`;

    });

    select.value = current;
}

function populateSessionFilter() {

    const select =
        document.getElementById(
            "sessionFilter"
        );

    const current =
        select.value;

    const sessions =
        [...new Set(
            rawData.map(x => x.session)
        )];

    select.innerHTML =
        `<option value="">
            All Sessions
        </option>`;

    sessions.forEach(session => {

        select.innerHTML +=
        `<option value="${session}">
            ${session}
        </option>`;

    });

    select.value = current;
}

/* ==========================================
   APPLY FILTERS
========================================== */

function applyFilters() {

    const startDate =
        document.getElementById(
            "startDate"
        ).value;

    const endDate =
        document.getElementById(
            "endDate"
        ).value;

    const station =
        document.getElementById(
            "stationFilter"
        ).value;

    const train =
        document.getElementById(
            "trainFilter"
        ).value;

    const session =
        document.getElementById(
            "sessionFilter"
        ).value;

    filteredData =
        rawData.filter(row => {

        let valid = true;

        if(startDate){

            valid =
            valid &&
            row.date >= startDate;

        }

        if(endDate){

            valid =
            valid &&
            row.date <= endDate;

        }

        if(station){

            valid =
            valid &&
            row.station === station;

        }

        if(train){

            valid =
            valid &&
            row.train === train;

        }

        if(session){

            valid =
            valid &&
            row.session === session;

        }

        return valid;

    });

    updateKPIs();

    renderRecords();

    renderStations();

    renderCharts();

}

/* ==========================================
   KPI CARDS
========================================== */

function updateKPIs() {

    const totalEntering =
        filteredData.reduce(
            (sum,row) =>
            sum + row.entering,
            0
        );

    const totalDropping =
        filteredData.reduce(
            (sum,row) =>
            sum + row.dropping,
            0
        );

    const stations =
        new Set(
            filteredData.map(
                x => x.station
            )
        );

    const trains =
        new Set(
            filteredData.map(
                x => x.train
            )
        );

    document
        .getElementById(
            "totalEntering"
        )
        .textContent =
        totalEntering.toLocaleString();

    document
        .getElementById(
            "totalDropping"
        )
        .textContent =
        totalDropping.toLocaleString();

    document
        .getElementById(
            "netFlow"
        )
        .textContent =
        (
            totalEntering -
            totalDropping
        ).toLocaleString();

    document
        .getElementById(
            "stationCount"
        )
        .textContent =
        stations.size;

    document
        .getElementById(
            "trainCount"
        )
        .textContent =
        trains.size;

}

/* ==========================================
   RECORDS TABLE
========================================== */

function renderRecords() {

    const body =
        document.getElementById(
            "recordsBody"
        );

    body.innerHTML = "";

    filteredData.forEach(row => {

        body.innerHTML += `
        <tr>

            <td>${row.date}</td>

            <td>${row.session}</td>

            <td>${row.timestamp}</td>

            <td>${row.train}</td>

            <td>${row.station}</td>

            <td>${row.direction}</td>

            <td>${row.entering}</td>

            <td>${row.dropping}</td>

        </tr>
        `;

    });

}

/* ==========================================
   STATION CARDS
========================================== */

function renderStations() {

    const container =
        document.getElementById(
            "stationCards"
        );

    container.innerHTML = "";

    const stations = {};

    filteredData.forEach(row => {

        if(!stations[row.station]) {

            stations[row.station] = {

                entering:0,

                dropping:0

            };

        }

        stations[row.station]
            .entering += row.entering;

        stations[row.station]
            .dropping += row.dropping;

    });

    Object.keys(stations)
        .forEach(station => {

        const net =
            stations[station]
            .entering -

            stations[station]
            .dropping;

        container.innerHTML += `
        <div class="station-card">

            <h3>${station}</h3>

            <div class="station-stat">
                <span>Entering</span>
                <span>${stations[station].entering}</span>
            </div>

            <div class="station-stat">
                <span>Dropping</span>
                <span>${stations[station].dropping}</span>
            </div>

            <div class="station-stat">
                <span>Net Flow</span>
                <span>${net}</span>
            </div>

        </div>
        `;

    });

}

/* ==========================================
   CHARTS
========================================== */

function renderCharts() {

    renderTrendChart();

    renderStationChart();

    renderSessionChart();

    renderDirectionChart();

}

/* ==========================================
   PASSENGER TREND
========================================== */

function renderTrendChart() {

    const grouped = {};

    filteredData.forEach(row => {

        if(!grouped[row.date]){

            grouped[row.date] = 0;

        }

        grouped[row.date] +=
            row.entering;

    });

    const labels =
        Object.keys(grouped);

    const values =
        Object.values(grouped);

    if(trendChart)
        trendChart.destroy();

    trendChart =
    new Chart(
        document.getElementById(
            "trendChart"
        ),
        {
            type:"line",
            data:{
                labels,
                datasets:[{
                    label:"Passengers",
                    data:values
                }]
            }
        }
    );

}

/* ==========================================
   STATION RANKING
========================================== */

function renderStationChart() {

    const grouped = {};

    filteredData.forEach(row => {

        if(!grouped[row.station]){

            grouped[row.station] = 0;

        }

        grouped[row.station] +=
            row.entering;

    });

    if(stationChart)
        stationChart.destroy();

    stationChart =
    new Chart(
        document.getElementById(
            "stationChart"
        ),
        {
            type:"bar",
            data:{
                labels:
                    Object.keys(grouped),

                datasets:[{

                    label:
                    "Passengers",

                    data:
                    Object.values(grouped)

                }]
            }
        }
    );

}

/* ==========================================
   SESSION CHART
========================================== */

function renderSessionChart() {

    const grouped = {};

    filteredData.forEach(row => {

        if(!grouped[row.session]){

            grouped[row.session] = 0;

        }

        grouped[row.session] +=
            row.entering;

    });

    if(sessionChart)
        sessionChart.destroy();

    sessionChart =
    new Chart(
        document.getElementById(
            "sessionChart"
        ),
        {
            type:"bar",
            data:{
                labels:
                    Object.keys(grouped),

                datasets:[{
                    label:"Passengers",
                    data:
                    Object.values(grouped)
                }]
            }
        }
    );

}

/* ==========================================
   DIRECTION CHART
========================================== */

function renderDirectionChart() {

    const grouped = {};

    filteredData.forEach(row => {

        if(!grouped[row.direction]){

            grouped[row.direction] = 0;

        }

        grouped[row.direction] +=
            row.entering;

    });

    if(directionChart)
        directionChart.destroy();

    directionChart =
    new Chart(
        document.getElementById(
            "directionChart"
        ),
        {
            type:"pie",
            data:{
                labels:
                    Object.keys(grouped),

                datasets:[{
                    data:
                    Object.values(grouped)
                }]
            }
        }
    );

}