const whatsappNumber = "237695142545"; // Numéro officiel CUD / HYSACAM

// === Initialisation de la carte ===
const map = L.map('map').setView([4.0503, 9.7679], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// === Quartiers et heures HYSACAM ===
const passages = [
  { quartier: "Akwa", coords: [4.070, 9.746], heure: "06:30" },
  { quartier: "Bonapriso", coords: [4.055, 9.745], heure: "07:00" },
  { quartier: "Makepe", coords: [4.080, 9.748], heure: "08:30" },
  { quartier: "Bali", coords: [4.060, 9.710], heure: "09:00" },
  { quartier: "Bonamoussadi", coords: [4.100, 9.715], heure: "10:00" }
];

// === Icônes personnalisées ===
const truckIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35],
});

// === Ajout des marqueurs sur la carte ===
passages.forEach(p => {
  const marker = L.marker(p.coords, { icon: truckIcon }).addTo(map);
  marker.bindPopup(`
    🚛 <b>HYSACAM - ${p.quartier}</b><br>
    🕓 Passage prévu : <b>${p.heure}</b><br>
    📍 Cliquez pour être notifié avant le passage.
  `);
});

// === Fonction de notification locale ===
function envoyerNotification(quartier, heure) {
  if (Notification.permission === "granted") {
    new Notification(`🚛 HYSACAM arrive à ${quartier}`, {
      body: `Le passage est prévu à ${heure}. Préparez vos déchets !`,
      icon: "https://cdn-icons-png.flaticon.com/512/3205/3205585.png"
    });
  }
}

// === Vérifier régulièrement les horaires ===
function verifierPassages() {
  const maintenant = new Date();
  const heureActuelle = maintenant.getHours() * 60 + maintenant.getMinutes();

  passages.forEach(p => {
    const [h, m] = p.heure.split(":").map(Number);
    const heurePassage = h * 60 + m;
    const diff = heurePassage - heureActuelle;

    if (diff > 0 && diff <= 15 && !p.notifie) {
      envoyerNotification(p.quartier, p.heure);
      p.notifie = true;
    }
  });
}
setInterval(verifierPassages, 60000); // vérifie toutes les minutes

// === Bouton d’activation des notifications ===
document.getElementById("enableNotifBtn").addEventListener("click", () => {
  if (Notification.permission === "granted") {
    alert("✅ Les notifications sont déjà activées !");
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        alert("🔔 Notifications activées ! Vous serez averti avant le passage.");
      } else {
        alert("❌ Vous avez refusé les notifications.");
      }
    });
  }
});

// Groupes de couches
const signalementsLayer = L.layerGroup().addTo(map);
const depotsLayer = L.layerGroup().addTo(map);
const trajetsLayer = L.layerGroup().addTo(map);

// === Dépôts officiels ===
const depots = [
  { name: "Dépôt Akwa", coords: [4.050, 9.700] },
  { name: "Dépôt Bonabéri", coords: [4.080, 9.690] },
  { name: "Dépôt Makepe", coords: [4.085, 9.760] },
  { name: "Dépôt Bonamoussadi", coords: [4.100, 9.740] }
];

depots.forEach(d => {
  L.marker(d.coords, {
    icon: L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/565/565547.png",
      iconSize: [30, 30]
    })
  })
  .addTo(depotsLayer)
  .bindPopup(`<b>${d.name}</b><br>🗑️ Point officiel de dépôt des ordures.`);
});

// === Trajets HYSACAM simulés ===
const trajets = [
  [[4.050, 9.700], [4.060, 9.710], [4.070, 9.720]],
  [[4.085, 9.760], [4.095, 9.750], [4.100, 9.740]]
];

trajets.forEach(t => {
  L.polyline(t, { color: "#00b894", weight: 4, opacity: 0.8 })
    .addTo(trajetsLayer)
    .bindPopup("🚛 Trajet HYSACAM");
});

// === Formulaire de signalement ===
document.getElementById("reportForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const quartier = document.getElementById("quartier").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!quartier || !description) {
    alert("⚠️ Veuillez remplir tous les champs.");
    return;
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      L.marker([lat, lon], {
        icon: L.icon({
          iconUrl: "https://cdn-icons-png.flaticon.com/512/484/484167.png",
          iconSize: [28, 28]
        })
      })
      .addTo(signalementsLayer)
      .bindPopup(`<b>Signalement Déchets</b><br>${quartier}<br>${description}`)
      .openPopup();

      map.setView([lat, lon], 15);

      const message = `🚨SIGNAL DÉCHETS - CUD\nQuartier : ${quartier}\nDescription : ${description}\nPosition : https://maps.google.com/?q=${lat},${lon}`;
      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank");

      e.target.reset();
    }, () => alert("❌ Impossible d’obtenir votre position."));
  } else {
    alert("🚫 Géolocalisation non supportée sur ce navigateur.");
  }
});

// === Filtres de la légende ===
document.getElementById("toggleSignalements").addEventListener("change", (e) => {
  e.target.checked ? signalementsLayer.addTo(map) : map.removeLayer(signalementsLayer);
});
document.getElementById("toggleDepots").addEventListener("change", (e) => {
  e.target.checked ? depotsLayer.addTo(map) : map.removeLayer(depotsLayer);
});
document.getElementById("toggleTrajets").addEventListener("change", (e) => {
  e.target.checked ? trajetsLayer.addTo(map) : map.removeLayer(trajetsLayer);
});
