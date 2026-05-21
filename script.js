// Data Mockup
const studyMaterials = [
    { id: 1, title: 'Chapter 1: Algebra Notes', type: 'PDF', size: '2.4 MB', icon: 'fa-file-pdf' },
    { id: 2, title: 'Lecture 4: Calculus Intro', type: 'Video', size: '45 MB', icon: 'fa-file-video' },
    { id: 3, title: 'Worksheet: Geometry', type: 'PDF', size: '1.1 MB', icon: 'fa-file-pdf' },
    { id: 4, title: 'Lecture 5: Integrals', type: 'Video', size: '60 MB', icon: 'fa-file-video' }
];

const assignments = [
    { id: 1, title: 'Algebra Problem Set', subject: 'Math', due: 'Tomorrow', status: 'Pending' },
    { id: 2, title: 'Physics Lab Report', subject: 'Physics', due: 'In 3 days', status: 'Pending' },
    { id: 3, title: 'History Essay', subject: 'History', due: 'Next Week', status: 'Pending' }
];

let offlineLibrary = [];
let isOffline = false;
let currentBandwidth = 500; // Kbps
let currentQuality = '360p';
let bufferingEvents = 2;
let totalSessions = 50;

// Chart Instance
let bandwidthChart;

// DOM Elements
const offlineToggle = document.getElementById('offline-toggle');
const connectionStatus = document.getElementById('connection-status');
const dlSpeed = document.getElementById('dl-speed');
const ulSpeed = document.getElementById('ul-speed');
const latencyEl = document.getElementById('latency');
const videoStatusText = document.getElementById('video-status-text');
const liveBadge = document.getElementById('live-badge');
const currentQualityEl = document.getElementById('current-quality');
const qualityLogList = document.getElementById('quality-log-list');
const bufferingRateEl = document.getElementById('buffering-rate');

// Init
function init() {
    initChart();
    renderMaterials();
    renderAssignments();
    
    // Simulate real-time bandwidth loop
    setInterval(updateNetworkSim, 1000);
    
    // Event Listeners
    offlineToggle.addEventListener('change', (e) => {
        isOffline = e.target.checked;
        handleOfflineToggle();
    });

    // Navigation setup
    setupNavigation();
}

// Navigation Logic
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-links li');
    const dashboardGrid = document.querySelector('.dashboard-grid');
    
    const sections = {
        'dashboard': document.querySelectorAll('.card'),
        'live-classes': document.querySelectorAll('.video-section'),
        'study-materials': document.querySelectorAll('.materials-section'),
        'offline-library': document.querySelectorAll('.offline-section'),
        'assignments': document.querySelectorAll('.assignments-section')
    };

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Update active state on sidebar
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const target = link.getAttribute('data-target');
            
            // Hide all sections first
            document.querySelectorAll('.card').forEach(card => {
                card.style.display = 'none';
            });
            
            // Show requested sections
            if (target === 'dashboard') {
                dashboardGrid.style.display = 'grid';
                document.querySelectorAll('.card').forEach(card => {
                    card.style.display = 'flex';
                });
            } else {
                dashboardGrid.style.display = 'block'; // Remove grid to allow full width
                if (sections[target]) {
                    sections[target].forEach(card => {
                        card.style.display = 'flex';
                        card.style.marginBottom = '1.5rem'; // Add margin when stacked
                    });
                }
            }
        });
    });
}

// Chart.js Setup
function initChart() {
    const ctx = document.getElementById('bandwidthChart').getContext('2d');
    
    // Initial empty data
    const labels = Array(15).fill('');
    const data = Array(15).fill(0);

    bandwidthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Bandwidth (Kbps)',
                data: data,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1200,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { display: false }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// Network Simulation
function updateNetworkSim() {
    if (isOffline) {
        currentBandwidth = 0;
    } else {
        // Random fluctuation between 100 and 1000 Kbps
        const fluctuation = (Math.random() - 0.5) * 300;
        currentBandwidth = Math.max(100, Math.min(1000, currentBandwidth + fluctuation));
    }

    // Update UI
    dlSpeed.innerText = `${Math.round(currentBandwidth)} Kbps`;
    ulSpeed.innerText = `${Math.round(currentBandwidth * 0.4)} Kbps`;
    
    let latency = 0;
    if (!isOffline) {
        latency = Math.round(15000 / Math.max(10, currentBandwidth) + Math.random() * 20);
    }
    latencyEl.innerText = isOffline ? '-- ms' : `${latency} ms`;

    // Update Status Label
    if (isOffline) {
        connectionStatus.innerText = 'Offline';
        connectionStatus.className = 'stat-value poor';
        connectionStatus.parentElement.parentElement.querySelector('.stat-icon').style.color = 'var(--status-red)';
    } else if (currentBandwidth > 600) {
        connectionStatus.innerText = 'Good';
        connectionStatus.className = 'stat-value good';
        connectionStatus.parentElement.parentElement.querySelector('.stat-icon').style.color = 'var(--status-green)';
    } else if (currentBandwidth > 300) {
        connectionStatus.innerText = 'Moderate';
        connectionStatus.className = 'stat-value moderate';
        connectionStatus.parentElement.parentElement.querySelector('.stat-icon').style.color = 'var(--status-yellow)';
    } else {
        connectionStatus.innerText = 'Poor';
        connectionStatus.className = 'stat-value poor';
        connectionStatus.parentElement.parentElement.querySelector('.stat-icon').style.color = 'var(--status-red)';
    }

    // Update Chart
    const dataArr = bandwidthChart.data.datasets[0].data;
    dataArr.push(currentBandwidth);
    dataArr.shift();
    
    // Change chart color based on bandwidth
    if (isOffline) {
        bandwidthChart.data.datasets[0].borderColor = '#ef4444';
        bandwidthChart.data.datasets[0].backgroundColor = 'rgba(239, 68, 68, 0.1)';
    } else if (currentBandwidth > 500) {
        bandwidthChart.data.datasets[0].borderColor = '#10b981';
        bandwidthChart.data.datasets[0].backgroundColor = 'rgba(16, 185, 129, 0.1)';
    } else {
        bandwidthChart.data.datasets[0].borderColor = '#f59e0b';
        bandwidthChart.data.datasets[0].backgroundColor = 'rgba(245, 158, 11, 0.1)';
    }
    bandwidthChart.update();

    // Adaptive Video Logic
    updateAdaptiveVideo();
    
    // Simulate buffering rate improvement
    if (!isOffline) {
        totalSessions += 0.1;
        if (currentBandwidth < 150 && Math.random() > 0.8) bufferingEvents += 1;
        const rate = ((bufferingEvents / totalSessions) * 100).toFixed(1);
        bufferingRateEl.innerText = `${rate}% (Optimized)`;
    }
}

function updateAdaptiveVideo() {
    if (isOffline) {
        if (currentQuality !== 'Offline') {
            videoStatusText.innerText = 'No Connection. Video Paused.';
            videoStatusText.parentElement.style.background = 'rgba(239,68,68,0.1)';
            liveBadge.style.display = 'none';
            logQualityChange('Stream Offline');
            currentQuality = 'Offline';
            currentQualityEl.innerText = '--';
        }
        return;
    }

    videoStatusText.innerText = 'Playing stream...';
    videoStatusText.parentElement.style.background = 'linear-gradient(45deg, #1e293b, #0f172a)';
    liveBadge.style.display = 'inline-block';

    let targetQuality = '144p';
    if (currentBandwidth > 800) targetQuality = '1080p';
    else if (currentBandwidth > 500) targetQuality = '720p';
    else if (currentBandwidth > 250) targetQuality = '360p';

    if (currentQuality !== targetQuality) {
        logQualityChange(`${currentQuality} → ${targetQuality}`);
        currentQuality = targetQuality;
        currentQualityEl.innerText = targetQuality;
    }
}

function logQualityChange(msg) {
    const now = new Date();
    const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    const li = document.createElement('li');
    li.innerHTML = `<span>${msg}</span> <span class="log-time">${timeStr}</span>`;
    qualityLogList.prepend(li);
    if (qualityLogList.children.length > 5) {
        qualityLogList.lastChild.remove();
    }
}

function handleOfflineToggle() {
    if (isOffline) {
        showToast('System is now OFFLINE. Live sync disabled.', 'warning');
    } else {
        showToast('System is ONLINE. Resuming sync...', 'success');
        currentBandwidth = 500; // Reset
    }
    updateNetworkSim();
}

// Render Study Materials
function renderMaterials() {
    const list = document.getElementById('materials-list');
    list.innerHTML = '';
    
    studyMaterials.forEach(item => {
        const isDownloaded = offlineLibrary.some(off => off.id === item.id);
        
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-icon"><i class="fa-solid ${item.icon}"></i></div>
                <div class="item-details">
                    <h4>${item.title}</h4>
                    <span class="item-meta">${item.type} • ${item.size}</span>
                </div>
            </div>
            ${isDownloaded 
                ? `<button class="btn btn-success" disabled><i class="fa-solid fa-check"></i> Saved</button>`
                : `<button class="btn btn-outline" onclick="downloadItem(${item.id})"><i class="fa-solid fa-download"></i> Download</button>`
            }
        `;
        list.appendChild(row);
    });
}

// Download Animation & Logic
function downloadItem(id) {
    if (isOffline) {
        showToast('Cannot download while offline.', 'error');
        return;
    }

    const item = studyMaterials.find(i => i.id === id);
    const row = document.querySelector(`#materials-list .item-row:nth-child(${id})`);
    const btn = row.querySelector('.btn');
    
    // Replace button with progress bar
    btn.outerHTML = `
        <div style="width: 100px;">
            <div style="font-size: 0.75rem; text-align:right; margin-bottom: 2px;" id="dl-text-${id}">0%</div>
            <div class="progress-bar">
                <div class="progress-fill" id="dl-prog-${id}"></div>
            </div>
        </div>
    `;
    
    let progress = 0;
    const interval = setInterval(() => {
        // Speed depends on bandwidth! 
        // Example: 10% base + bandwidth factor
        progress += (10 + (currentBandwidth / 100));
        
        if (progress >= 100) {
            clearInterval(interval);
            offlineLibrary.push(item);
            renderMaterials();
            renderOfflineLibrary();
            showToast(`${item.title} downloaded for offline use.`, 'success');
        } else {
            document.getElementById(`dl-prog-${id}`).style.width = `${progress}%`;
            document.getElementById(`dl-text-${id}`).innerText = `${Math.floor(progress)}%`;
        }
    }, 200);
}

// Render Offline Library
function renderOfflineLibrary() {
    const list = document.getElementById('offline-list');
    
    if (offlineLibrary.length === 0) {
        list.innerHTML = '<div class="empty-state">No items downloaded yet.</div>';
        return;
    }
    
    list.innerHTML = '';
    offlineLibrary.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-icon"><i class="fa-solid ${item.icon}"></i></div>
                <div class="item-details">
                    <h4>${item.title}</h4>
                    <span class="item-meta">Available Offline • ${item.size}</span>
                </div>
            </div>
            <button class="btn btn-primary" onclick="openOfflineItem('${item.title}')"><i class="fa-solid fa-play"></i> Open</button>
        `;
        list.appendChild(row);
    });
}

function openOfflineItem(title) {
    // Works even offline!
    showToast(`Opening "${title}" from local storage...`, 'success');
}

// Render Assignments
function renderAssignments() {
    const list = document.getElementById('assignments-list');
    list.innerHTML = '';
    
    assignments.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-icon"><i class="fa-solid fa-file-signature"></i></div>
                <div class="item-details">
                    <h4>${item.title}</h4>
                    <span class="item-meta">${item.subject} • Due: ${item.due}</span>
                </div>
            </div>
            <button class="btn btn-primary" onclick="submitAssignment(${item.id})"><i class="fa-solid fa-upload"></i> Submit</button>
        `;
        list.appendChild(row);
    });
}

function submitAssignment(id) {
    if (isOffline) {
        showToast('Offline mode active. Submission queued and will sync when online.', 'warning');
    } else {
        showToast('Assignment submitted successfully!', 'success');
        const row = document.querySelector(`#assignments-list .item-row:nth-child(${id})`);
        const btn = row.querySelector('.btn');
        btn.className = 'btn btn-success';
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Submitted';
        btn.disabled = true;
    }
}

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = 'fa-info-circle';
    let color = 'var(--text-primary)';
    if (type === 'success') { icon = 'fa-check-circle'; color = 'var(--status-green)'; }
    if (type === 'warning') { icon = 'fa-exclamation-triangle'; color = 'var(--status-yellow)'; }
    if (type === 'error') { icon = 'fa-times-circle'; color = 'var(--status-red)'; }

    toast.innerHTML = `
        <i class="fa-solid ${icon}" style="color: ${color}; font-size: 1.25rem;"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Run init
init();
