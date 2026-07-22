// 1. Map Initialize karna aur default location India (Delhi) par set karna
// Coordinates: [20.5937, 78.9629] (Center of India roughly), Zoom level: 5
const map = L.map('pollution-map').setView([20.5937, 78.9629], 5);

// 2. Base Map Tile Layer add karna (OpenStreetMap free hai)
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

console.log("Map successfully initialized!");
// 3. Multi-City Dummy AQI Data create karna
const cityData = [
    { name: "Delhi", coords: [28.7041, 77.1025], aqi: 310, color: "red" },     // Severe
    { name: "Mumbai", coords: [19.0760, 72.8777], aqi: 180, color: "orange" }, // Poor
    { name: "Kolkata", coords: [22.5726, 88.3639], aqi: 155, color: "orange" },// Poor
    { name: "Bengaluru", coords: [12.9716, 77.5946], aqi: 85, color: "green" }, // Satisfactory
    { name: "Chennai", coords: [13.0827, 80.2707], aqi: 95, color: "green" }    // Satisfactory
];

// 4. Har city ke liye map par ek colored circle marker add karna
cityData.forEach(city => {
    L.circleMarker(city.coords, {
        radius: 15,
        fillColor: city.color,
        color: "#000",
        weight: 1,
        opacity: 1,
        fillOpacity: 0.7
    })
    .bindPopup(`<b>${city.name}</b><br>AQI Level: ${city.aqi}`)
    .addTo(map);
});
// 5. Multi-Language Dictionary for Citizen Health Advisory
const advisories = {
    en: {
        title: "Health Risk Alert:",
        message: "Air quality is Poor. Sensitive groups should limit outdoor exertion.",
        icon: "fa-triangle-exclamation"
    },
    hi: {
        title: "स्वास्थ्य जोखिम चेतावनी:",
        message: "वायु गुणवत्ता खराब है। संवेदनशील समूहों को बाहर निकलने से बचना चाहिए।",
        icon: "fa-triangle-exclamation"
    },
    kn: {
        title: "ಆರೋಗ್ಯ ಅಪಾಯದ ಎಚ್ಚರಿಕೆ:",
        message: "ಗಾಳಿಯ ಗುಣಮಟ್ಟ ಕಳಪೆಯಾಗಿದೆ. ಸೂಕ್ಷ್ಮ ಗುಂಪುಗಳು ಹೊರಾಂಗಣ ಚಟುವಟಿಕೆಗಳನ್ನು ಸೀಮಿತಗೊಳಿಸಬೇಕು.",
        icon: "fa-triangle-exclamation"
    },
    ta: {
        title: "சுகாதார ஆபத்து எச்சரிக்கை:",
        message: "காற்றின் தரம் மோசமாக உள்ளது. உணர்திறன் கொண்ட குழுக்கள் வெளிப்புற செயல்பாடுகளை குறைக்க வேண்டும்.",
        icon: "fa-triangle-exclamation"
    }
};
// 6. Language Selection Logic
const languageSelector = document.getElementById('languageSelector');
const advisoryBox = document.getElementById('healthAdvisoryBox');

languageSelector.addEventListener('change', function() {
    const selectedLang = this.value; // 'en', 'hi', 'kn', or 'ta'
    const translation = advisories[selectedLang];
    
    // Alert box ka HTML update karna
    advisoryBox.innerHTML = `
        <i class="fa-solid ${translation.icon}"></i> 
        <strong>${translation.title}</strong> ${translation.message}
    `;
});
// 7. Live API Data Fetching (WAQI API)
async function fetchLiveAQI(city) {
    // API token ('demo' is for testing, generate your own at aqicn.org for final project)
    const token = "demo"; 
    const url = `https://api.waqi.info/feed/${city}/?token=${token}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.status === "ok") {
            const aqi = data.data.aqi;
            const primaryPollutant = data.data.dominentpol;
            
            // Sidebar UI update karna
            document.getElementById('currentAqi').innerText = `AQI: ${aqi}`;
            document.getElementById('dominantPollutant').innerText = `Primary Pollutant: ${primaryPollutant.toUpperCase()}`;
            
            // Dynamic color coding based on AQI level
            const aqiElement = document.getElementById('currentAqi');
            if(aqi > 300) aqiElement.className = "card-title text-danger"; // Severe
            else if(aqi > 150) aqiElement.className = "card-title text-warning"; // Poor
            else aqiElement.className = "card-title text-success"; // Good
            
        } else {
            console.error("API error or city not found");
        }
    } catch (error) {
        console.error("Failed to fetch data:", error);
    }
}

// Page load hone par Delhi ka data fetch karein
fetchLiveAQI("delhi");
// 8. Fetch AI Predictions and Render Chart
let forecastChartInstance = null;

async function fetchAndRenderPrediction(city) {
    try {
        // Calling our local Python FastAPI backend
        const response = await fetch(`http://localhost:8000/predict/${city}`);
        const data = await response.json();
        
        const ctx = document.getElementById('forecastChart').getContext('2d');
        
        // Agar purana chart hai, toh usko destroy karo naya banane se pehle
        if (forecastChartInstance) {
            forecastChartInstance.destroy();
        }
        
        forecastChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.forecast_hours,
                datasets: [{
                    label: `Predicted AQI (${city.toUpperCase()})`,
                    data: data.predicted_aqi,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderWidth: 2,
                    tension: 0.4, // Smooth curve
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: false }
                }
            }
        });
    } catch (error) {
        console.error("Prediction backend is not running.", error);
    }
}

// Page load par Delhi ka prediction load karein
fetchAndRenderPrediction("delhi");