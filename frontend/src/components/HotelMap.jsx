import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';

// Fix Leaflet default marker icons when bundled with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapViewUpdater({ hotelPosition, userPosition }) {
  const map = useMap();

  useEffect(() => {
    if (userPosition) {
      const bounds = L.latLngBounds([hotelPosition, userPosition]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    } else {
      map.setView(hotelPosition, 13);
    }
  }, [map, hotelPosition[0], hotelPosition[1], userPosition?.[0], userPosition?.[1]]);

  return null;
}

function HotelMap({ title, price, latitude, longitude, userLocation = null }) {
  const hotelPosition = [Number(latitude), Number(longitude)];
  const userPosition = userLocation
    ? [Number(userLocation.latitude), Number(userLocation.longitude)]
    : null;

  return (
    <div className="hotel-map-wrapper" aria-label={`Map showing location of ${title}`}>
      <MapContainer
        center={hotelPosition}
        zoom={13}
        scrollWheelZoom={false}
        className="hotel-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={hotelPosition}>
          <Popup>
            <strong>{title}</strong>
            <br />
            ${Number(price).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            / night
          </Popup>
        </Marker>

        {userPosition && (
          <>
            <CircleMarker
              center={userPosition}
              radius={8}
              pathOptions={{
                color: '#1d4ed8',
                fillColor: '#3b82f6',
                fillOpacity: 0.9,
                weight: 2,
              }}
            >
              <Popup>Your location</Popup>
            </CircleMarker>

            <Polyline
              positions={[userPosition, hotelPosition]}
              pathOptions={{
                color: '#3b71ca',
                weight: 2,
                dashArray: '6 6',
              }}
            />
          </>
        )}

        <MapViewUpdater hotelPosition={hotelPosition} userPosition={userPosition} />
      </MapContainer>
    </div>
  );
}

export default HotelMap;
