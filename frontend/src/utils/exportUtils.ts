import type { Reservoir } from '../types';

/**
 * Export reservoirs data to CSV format
 */
export const exportToCSV = (reservoirs: Reservoir[], filename: string = 'reservoirs_data') => {
    // Define all columns with comprehensive data
    const headers = [
        'ID',
        'Nom',
        'Capacité Maximum (L)',
        'Niveau Actuel (L)',
        'Seuil Minimum (L)',
        'Seuil Maximum (L)',
        'Utilisation (%)',
        'Volume Disponible (L)',
        'Statut',
        'Marge Sécurité Min (L)',
        'Marge Sécurité Max (L)',
        'Efficacité',
        'Date Création',
        'Dernière Mise à Jour',
    ];

    // Prepare data rows
    const rows = reservoirs.map(reservoir => {
        const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        const minThreshold = (reservoir.seuil_min / reservoir.capacite_max) * 100;
        const maxThreshold = (reservoir.seuil_max / reservoir.capacite_max) * 100;
        const available = reservoir.capacite_max - reservoir.niveau_actuel;
        const marginMin = reservoir.niveau_actuel - reservoir.seuil_min;
        const marginMax = reservoir.seuil_max - reservoir.niveau_actuel;
        const status = utilization >= maxThreshold ? 'Critique' : utilization <= minThreshold ? 'Alerte' : 'Normal';
        const efficiency = utilization > 40 && utilization < 85 ? 'Optimal' : 'Sous-optimal';

        return [
            reservoir.id || 'N/A',
            reservoir.nom || 'Sans nom',
            reservoir.capacite_max.toFixed(2),
            reservoir.niveau_actuel.toFixed(2),
            reservoir.seuil_min.toFixed(2),
            reservoir.seuil_max.toFixed(2),
            utilization.toFixed(2),
            available.toFixed(2),
            status,
            marginMin.toFixed(2),
            marginMax.toFixed(2),
            efficiency,
            new Date().toISOString().split('T')[0],
            new Date().toISOString().split('T')[0],
        ];
    });

    // Create CSV content
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Export reservoirs data to Excel format (using HTML table method)
 */
export const exportToExcel = (reservoirs: Reservoir[], filename: string = 'reservoirs_data') => {
    // Create comprehensive table with styling
    const headers = [
        'ID',
        'Nom',
        'Capacité Max (L)',
        'Niveau Actuel (L)',
        'Seuil Min (L)',
        'Seuil Max (L)',
        'Utilisation (%)',
        'Disponible (L)',
        'Statut',
        'Marge Min (L)',
        'Marge Max (L)',
        'Efficacité',
    ];

    const rows = reservoirs.map(reservoir => {
        const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        const minThreshold = (reservoir.seuil_min / reservoir.capacite_max) * 100;
        const maxThreshold = (reservoir.seuil_max / reservoir.capacite_max) * 100;
        const available = reservoir.capacite_max - reservoir.niveau_actuel;
        const marginMin = reservoir.niveau_actuel - reservoir.seuil_min;
        const marginMax = reservoir.seuil_max - reservoir.niveau_actuel;
        const status = utilization >= maxThreshold ? 'Critique' : utilization <= minThreshold ? 'Alerte' : 'Normal';
        const efficiency = utilization > 40 && utilization < 85 ? 'Optimal' : 'Sous-optimal';
        const statusColor = status === 'Critique' ? '#ef4444' : status === 'Alerte' ? '#f59e0b' : '#10b981';

        return {
            data: [
                reservoir.id || 'N/A',
                reservoir.nom || 'Sans nom',
                reservoir.capacite_max.toFixed(2),
                reservoir.niveau_actuel.toFixed(2),
                reservoir.seuil_min.toFixed(2),
                reservoir.seuil_max.toFixed(2),
                utilization.toFixed(2),
                available.toFixed(2),
                status,
                marginMin.toFixed(2),
                marginMax.toFixed(2),
                efficiency,
            ],
            statusColor,
        };
    });

    // Create HTML table with Excel-compatible styling
    const htmlTable = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <style>
          table { border-collapse: collapse; width: 100%; }
          th { 
            background-color: #667eea; 
            color: white; 
            font-weight: bold; 
            padding: 12px; 
            text-align: left;
            border: 1px solid #ddd;
          }
          td { 
            padding: 10px; 
            border: 1px solid #ddd;
          }
          tr:nth-child(even) { background-color: #f9fafb; }
          .status-cell { font-weight: bold; }
        </style>
      </head>
      <body>
        <h2>Rapport des Réservoirs - ${new Date().toLocaleDateString('fr-FR')}</h2>
        <p><strong>Total de réservoirs:</strong> ${reservoirs.length}</p>
        <table>
          <thead>
            <tr>
              ${headers.map(h => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(row => `
              <tr>
                ${row.data.map((cell, idx) =>
        idx === 8
            ? `<td class="status-cell" style="color: ${row.statusColor}">${cell}</td>`
            : `<td>${cell}</td>`
    ).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
        <br>
        <p><em>Généré par AquaManager Pro - ${new Date().toLocaleString('fr-FR')}</em></p>
      </body>
    </html>
  `;

    // Create and download file
    const blob = new Blob([htmlTable], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Export summary statistics to CSV
 */
export const exportSummaryToCSV = (reservoirs: Reservoir[], filename: string = 'summary_statistics') => {
    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const criticalCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return pct >= maxPct;
    }).length;

    const warningCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.niveau_actuel) * 100;
        const minPct = (r.seuil_min / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return pct <= minPct && pct < maxPct;
    }).length;

    const normalCount = reservoirs.length - criticalCount - warningCount;

    const summaryData = [
        ['Métrique', 'Valeur'],
        ['Total Réservoirs', reservoirs.length],
        ['Capacité Totale (L)', totalCapacity.toFixed(2)],
        ['Volume Actuel Total (L)', totalCurrent.toFixed(2)],
        ['Utilisation Moyenne (%)', avgUtilization.toFixed(2)],
        ['Réservoirs Normaux', normalCount],
        ['Réservoirs en Alerte', warningCount],
        ['Réservoirs Critiques', criticalCount],
        ['Date du Rapport', new Date().toLocaleDateString('fr-FR')],
        ['Heure du Rapport', new Date().toLocaleTimeString('fr-FR')],
    ];

    const csvContent = summaryData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
