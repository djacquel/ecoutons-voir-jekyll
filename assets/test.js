
    document.addEventListener('DOMContentLoaded', () => {
      // 1. Initialisation de la carte (exemple Sarrey ou Auberive)
      const latDefault = 48.0039;
      const lngDefault = 5.4264;

      const map = L.map('map').setView([latDefault, lngDefault], 15);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(map);

      // 2. Gestion de la Géolocalisation avec mise à jour périodique
      let userMarker = null;
      const geolocAlert = document.getElementById('geolocAlert');
      const retryGeolocBtn = document.getElementById('retryGeolocBtn');

      function updatePositionOnMap(position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Masquer l'alerte si la géolocalisation fonctionne
        if (geolocAlert) geolocAlert.style.display = 'none';

        const userIcon = L.divIcon({
          className: 'user-position-marker',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });

        if (userMarker) {
          // Déplace le marqueur existant sans recharger toute la carte
          userMarker.setLatLng([lat, lng]);
        } else {
          // Crée le marqueur s'il n'existe pas encore
          userMarker = L.marker([lat, lng], { icon: userIcon })
            .addTo(map)
            .bindPopup('<strong>Vous êtes ici</strong>');
        }
      }

      function handleGeolocError(error) {
        if (geolocAlert) geolocAlert.style.display = 'flex';
      }

      function startGeolocTracking() {
        if (!navigator.geolocation) {
          handleGeolocError();
          return;
        }

        // Première lecture immédiate
        navigator.geolocation.getCurrentPosition(updatePositionOnMap, handleGeolocError, {
          enableHighAccuracy: true,
          timeout: 10000
        });

        // Mise à jour planifiée toutes les 30 secondes (30000 millisecondes)
        setInterval(() => {
          navigator.geolocation.getCurrentPosition(updatePositionOnMap, handleGeolocError, {
            enableHighAccuracy: true,
            maximumAge: 10000, // Accepte une position en cache datant de moins de 10s pour économiser la batterie
            timeout: 10000
          });
        }, 30000);
      }

      // Lancement au chargement de la page
      startGeolocTracking();

      if (retryGeolocBtn) {
        retryGeolocBtn.addEventListener('click', startGeolocTracking);
      }
    });
