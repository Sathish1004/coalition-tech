document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
    const USERNAME = 'coalition';
    const PASSWORD = 'skills-test';

    // Encode credentials for Basic Auth
    const encodedCredentials = btoa(`${USERNAME}:${PASSWORD}`);

    // Select DOM elements
    const systolicValue = document.getElementById('systolic-value');
    const systolicTrend = document.getElementById('systolic-trend');
    const diastolicValue = document.getElementById('diastolic-value');
    const diastolicTrend = document.getElementById('diastolic-trend');
    const respiratoryValue = document.getElementById('respiratory-value');
    const respiratoryStatus = document.getElementById('respiratory-status');
    const temperatureValue = document.getElementById('temperature-value');
    const temperatureStatus = document.getElementById('temperature-status');
    const heartRateValue = document.getElementById('heart-rate-value');
    const heartRateStatus = document.getElementById('heart-rate-status');
    const diagnosticTableBody = document.querySelector('#diagnostic-table tbody');
    const labList = document.getElementById('lab-list');
    const profileImg = document.getElementById('profile-img');
    const profileName = document.getElementById('profile-name');
    const profileDob = document.getElementById('profile-dob');
    const profileGender = document.getElementById('profile-gender');
    const profilePhone = document.getElementById('profile-phone');
    const profileEmergency = document.getElementById('profile-emergency');
    const profileInsurance = document.getElementById('profile-insurance');

    let allPatients = [];
    let currentChart = null;

    async function fetchPatientData() {
        try {
            const response = await fetch(API_URL, {
                headers: {
                    'Authorization': `Basic ${encodedCredentials}`
                }
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            allPatients = await response.json();
            
            // Populate the list
            populatePatientList(allPatients);

            // Default selection: Jessica Taylor
            const jessica = allPatients.find(patient => patient.name === 'Jessica Taylor');
            if (jessica) {
                updateDashboard(jessica);
            }
        } catch (error) {
            console.error('Error fetching patient data:', error);
        }
    }

    function populatePatientList(patients) {
        const patientList = document.getElementById('patient-list');
        patientList.innerHTML = patients.map(patient => `
            <li class="patient-item ${patient.name === 'Jessica Taylor' ? 'active' : ''}" data-name="${patient.name}">
                <img src="${patient.profile_picture}" alt="${patient.name}" class="patient-avatar">
                <div class="patient-info">
                    <span class="patient-name">${patient.name}</span>
                    <span class="patient-meta">${patient.gender}, ${patient.age}</span>
                </div>
                <img src="assets/images/more_horizontal_icon.svg" alt="More" class="more-icon">
            </li>
        `).join('');

        // Add click listeners
        const items = patientList.querySelectorAll('.patient-item');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const name = item.getAttribute('data-name');
                const selected = allPatients.find(p => p.name === name);
                
                // Update active class
                items.forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                updateDashboard(selected);
            });
        });
    }

    function updateDashboard(patient) {
        // Update Profile Section
        profileImg.src = patient.profile_picture || '';
        profileName.textContent = patient.name;
        profileDob.textContent = formatDate(patient.date_of_birth);
        profileGender.textContent = patient.gender;
        profilePhone.textContent = patient.phone_number;
        profileEmergency.textContent = patient.emergency_contact;
        profileInsurance.textContent = patient.insurance_type;

        // Update Diagnosis History (Vitals)
        // We take the latest record from diagnosis_history
        if (patient.diagnosis_history && patient.diagnosis_history.length > 0) {
            const latest = patient.diagnosis_history[0];
            
            systolicValue.textContent = latest.blood_pressure.systolic.value;
            systolicTrend.innerHTML = getTrendHTML(latest.blood_pressure.systolic.levels);
            
            diastolicValue.textContent = latest.blood_pressure.diastolic.value;
            diastolicTrend.innerHTML = getTrendHTML(latest.blood_pressure.diastolic.levels);

            respiratoryValue.textContent = `${latest.respiratory_rate.value} bpm`;
            respiratoryStatus.textContent = latest.respiratory_rate.levels;

            temperatureValue.textContent = `${latest.temperature.value}°F`;
            temperatureStatus.textContent = latest.temperature.levels;

            heartRateValue.textContent = `${latest.heart_rate.value} bpm`;
            heartRateStatus.textContent = latest.heart_rate.levels;

            // Initialize Chart
            initBloodPressureChart(patient.diagnosis_history.slice(0, 6).reverse());
        }

        // Update Diagnostic List
        if (patient.diagnostic_list) {
            diagnosticTableBody.innerHTML = patient.diagnostic_list.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.description}</td>
                    <td>${item.status}</td>
                </tr>
            `).join('');
        }

        // Update Lab Results
        if (patient.lab_results) {
            labList.innerHTML = patient.lab_results.map(lab => `
                <li class="lab-item">
                    <span class="lab-name">${lab}</span>
                    <img src="assets/images/download_icon.svg" alt="Download" class="download-icon">
                </li>
            `).join('');
        }
    }

    function initBloodPressureChart(historyData) {
        if (currentChart) {
            currentChart.destroy();
        }
        const ctx = document.getElementById('bloodPressureChart').getContext('2d');
        
        const labels = historyData.map(d => `${d.month.substring(0, 3)}, ${d.year}`);
        const systolicData = historyData.map(d => d.blood_pressure.systolic.value);
        const diastolicData = historyData.map(d => d.blood_pressure.diastolic.value);

        currentChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Systolic',
                        data: systolicData,
                        borderColor: '#C26EB4',
                        backgroundColor: '#C26EB4',
                        tension: 0.4,
                        pointRadius: 6,
                        pointBackgroundColor: '#E66FD2',
                        borderWidth: 2
                    },
                    {
                        label: 'Diastolic',
                        data: diastolicData,
                        borderColor: '#7E6CAB',
                        backgroundColor: '#7E6CAB',
                        tension: 0.4,
                        pointRadius: 6,
                        pointBackgroundColor: '#8C6FE6',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 400 // Faster animation to prevent "moving" feeling
                },
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 60,
                        max: 180,
                        ticks: {
                            stepSize: 20
                        },
                        grid: {
                            color: '#E3E4E6'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    function formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    function getTrendHTML(level) {
        const isHigher = level.toLowerCase().includes('higher');
        const isLower = level.toLowerCase().includes('lower');
        let icon = '';
        if (isHigher) icon = '<img src="assets/images/ArrowUp.svg" alt="Higher">';
        if (isLower) icon = '<img src="assets/images/ArrowDown.svg" alt="Lower">';
        
        return `${icon} ${level}`;
    }

    function initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
                
                // Optional: If we had other sections, we could toggle them here.
                // For now, we just update the visual active state.
            });
        });
    }

    // Start fetching and navigation
    fetchPatientData();
    initNavigation();
});
