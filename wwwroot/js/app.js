function updateClock() {
    const now = new Date();
    
    const heures = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const secondes = String(now.getSeconds()).padStart(2, '0');
    const timeString = `${heures}:${minutes}:${secondes}`;
    
    const jour = String(now.getDate()).padStart(2, '0');
    const mois = String(now.getMonth() + 1).padStart(2, '0');
    const annee = now.getFullYear();
    const dateString = `${jour}/${mois}/${annee}`;

    if (document.getElementById('sb-time')) document.getElementById('sb-time').textContent = timeString;
    if (document.getElementById('card-clock')) document.getElementById('card-clock').textContent = timeString;
    if (document.getElementById('sb-date')) document.getElementById('sb-date').textContent = dateString;
    if (document.getElementById('card-date')) document.getElementById('card-date').textContent = dateString;
}
setInterval(updateClock, 1000);
updateClock();

document.querySelectorAll('.menu-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();

        document.querySelectorAll('.menu-link').forEach(item => item.classList.remove('active'));
        this.classList.add('active');

        document.querySelectorAll('.page-content').forEach(page => page.classList.remove('active'));

        const target = this.getAttribute('data-target');
        const targetPage = document.getElementById(`content-${target}`);
        if (targetPage) targetPage.classList.add('active');

        const textLabel = this.textContent.trim();
        const iconHTML = this.querySelector('i').outerHTML;
        document.getElementById('page-title').innerHTML = `${iconHTML} ${textLabel}`;
    });
});

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    
    if (document.body.classList.contains('light-mode')) {
        themeToggle.className = 'fa-solid fa-sun';
    } else {
        themeToggle.className = 'fa-solid fa-moon';
    }
});

const btnActualiser = document.querySelector('.btn-actualiser');
const iconActualiser = btnActualiser.querySelector('i');

const ctx = document.getElementById('monitoringChart').getContext('2d');
const monitoringChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['15:00', '18:00', '21:00', '00:00', '03:00', '06:00', '09:00', '12:00', '15:00'],
        datasets: [
            {
                label: 'CPU (%)',
                data: [24, 22, 21, 23, 21, 22, 23, 22, 25],
                borderColor: '#3b82f6',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointBackgroundColor: '#3b82f6',
                tension: 0.2
            },
            {
                label: 'Mémoire (%)',
                data: [42, 40, 43, 41, 42, 43, 41, 42, 45],
                borderColor: '#10b981',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointBackgroundColor: '#10b981',
                tension: 0.2
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top', labels: { color: '#9ca3af', boxWidth: 12 } }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#6b7280' } },
            y: { min: 0, max: 100, grid: { color: '#1e293b' }, ticks: { color: '#6b7280', stepSize: 20 } }
        }
    }
});

function chargerDonneesSupervision() {
    fetch('azure-data.json')
        .then(response => {
            if (!response.ok) throw new Error();
            return response.json();
        })
        .then(data => {
            document.getElementById('stat-cpu').textContent = data.cpu_usage + '%';
            document.getElementById('circle-cpu').textContent = data.cpu_usage + '%';
            
            document.getElementById('stat-ram').textContent = data.ram_usage + '%';
            document.getElementById('circle-ram').textContent = data.ram_usage + '%';
            
            document.getElementById('stat-status').textContent = data.status;

            document.getElementById('sb-status-text').textContent = (data.status === 'Online') ? 'En ligne' : 'Hors ligne';
            document.getElementById('global-status-title').textContent = (data.status === 'Online') ? 'En ligne' : 'Hors ligne';
            document.getElementById('global-status-badge').textContent = data.status.toUpperCase();
            document.getElementById('global-status-desc').textContent = "Données récupérées avec succès via l'architecture de secours (Mock API Azure).";

            const tableBody = document.getElementById('table-servers-body');
            tableBody.innerHTML = '';

            data.servers.forEach(serveur => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${serveur.nom}</td>
                    <td>${serveur.type}</td>
                    <td>${serveur.region}</td>
                    <td>${serveur.ip}</td>
                    <td><span class="badge badge-success">${serveur.statut}</span></td>
                `;
                tableBody.appendChild(row);
            });

            const logContainer = document.getElementById('log-terminal-container');
            const now = new Date();
            const dateStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
            
            logContainer.innerHTML = `
                <p>[${dateStr} ${now.getHours()}:${now.getMinutes()}:10] INFO : Synchronisation avec le fichier d'infrastructure réussie.</p>
                <p>[${dateStr} 08:30:15] INFO : Sauvegarde automatique des bases de données effectuée.</p>
                <p>[${dateStr} 04:12:02] WARNING : Légère variation des métriques de requêtes, aucune alerte générée.</p>
            `;
        })
        .catch(() => {
            document.getElementById('global-status-title').textContent = "Erreur Connexion";
            document.getElementById('global-status-desc').textContent = "Impossible de joindre le point d'accès de supervision.";
        });
}

document.addEventListener('DOMContentLoaded', chargerDonneesSupervision);

btnActualiser.addEventListener('click', function() {
    iconActualiser.classList.add('fa-spin');
    
    setTimeout(() => {
        iconActualiser.classList.remove('fa-spin');
    }, 1000);

    monitoringChart.data.datasets[0].data[8] = Math.floor(Math.random() * (35 - 20) + 20);
    monitoringChart.update();
    chargerDonneesSupervision();
});