export const defaultAdminStats = [
  { label: "Users", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Blocked Users", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Total Reported Accounts", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "In Progress Reports", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "On Hold Reports", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Approved Reports", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
  { label: "Rejected Reports", value: "0", percentage: "0%", increase: true, chartLabels: [null, null, null, null, null, null, null], attrs: { md: "4", sm: "6" }, datasets: [{ hoverBorderColor: "#ffffff", data: [1, 2, 1, 3, 5, 4, 7], backgroundColor: "rgba(0,123,255,0.1)", borderColor: "rgba(0,123,255,1)", borderWidth: 1.5 }] },
];

export const deriveReportsByStatusData = (dynamicStats) => {
  return {
    datasets: [{ hoverBorderColor: "#ffffff", data: [
      parseInt(dynamicStats[3].value), 
      parseInt(dynamicStats[4].value), 
      parseInt(dynamicStats[5].value), 
      parseInt(dynamicStats[6].value)
    ], backgroundColor: ["#007bff", "#17a2b8", "#28a745", "#dc3545"] }],
    labels: ["In Progress", "On Hold", "Approved", "Rejected"]
  };
};
