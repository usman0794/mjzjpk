export const defaultSmallStats = [
  { label: "Total Reported Accounts", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "In Progress", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "On Hold", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Approved", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Rejected", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
];

export const deriveUsersByDeviceChartData = (stats) => {
  return {
    datasets: [{ hoverBorderColor: "#ffffff", data: [
      parseInt(stats[1]?.value || 0), 
      parseInt(stats[2]?.value || 0), 
      parseInt(stats[3]?.value || 0), 
      parseInt(stats[4]?.value || 0)
    ], backgroundColor: ["#007bff", "#17a2b8", "#28a745", "#dc3545"] }],
    labels: ["In Progress", "On Hold", "Approved", "Rejected"]
  };
};
