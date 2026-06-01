// =====================================================
// MAP
// =====================================================

const map = L.map('map').setView(
    [16.5062, 80.6480],
    11
);

// =====================================================
// TILE LAYER
// =====================================================

L.tileLayer(
'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
{
    attribution:'© OpenStreetMap'
}).addTo(map);

// =====================================================
// VARIABLES
// =====================================================

let cameras = [];

let markers = [];

let allPolylines = [];

let allCircles = [];

let theftMarker = null;

let nearbyCameraSet = new Set();

let top5Markers = [];

let suggestedMarkers = [];

// =====================================================
// VIJAYAWADA COMMISSIONERATE BORDER
// =====================================================

const vijayawadaBorder = [

    [17.1400, 80.1500],
    [17.1200, 80.4200],
    [17.0600, 80.7600],
    [16.9400, 81.0200],
    [16.7600, 81.1800],
    [16.5200, 81.1800],
    [16.3000, 81.0400],
    [16.1200, 80.8200],
    [16.0200, 80.5200],
    [16.1000, 80.2400],
    [16.3200, 80.0500],
    [16.6200, 80.0200],
    [16.9200, 80.0600]

];

// =====================================================
// BORDER DRAW
// =====================================================

L.polygon(vijayawadaBorder, {

    color:'red',
    weight:4,
    fillOpacity:0.03,
    interactive:false

}).addTo(map);

// =====================================================
// CCTV ICON
// =====================================================

const greenIcon = L.icon({

    iconUrl:'cctv.png',

    iconSize:[28,28],

    iconAnchor:[14,14]

});

// =====================================================
// VEHICLE ICONS
// =====================================================

const bikeIcon = L.icon({

    iconUrl:'https://cdn-icons-png.flaticon.com/512/2972/2972185.png',

    iconSize:[16,16],

    iconAnchor:[8,8]

});

const carIcon = L.icon({

    iconUrl:'https://cdn-icons-png.flaticon.com/512/744/744465.png',

    iconSize:[18,18],

    iconAnchor:[9,9]

});

// =====================================================
// ROUTE COLORS
// =====================================================

const routeColors = [

    "#2563eb",
    "#16a34a",
    "#ea580c",
    "#9333ea",
    "#dc2626",
    "#0891b2",
    "#0f766e",
    "#e11d48",
    "#f59e0b",
    "#14b8a6",
    "#84cc16",
    "#ef4444"

];

// =====================================================
// LOAD CAMERAS
// =====================================================

fetch("cameras.json")

.then(response => response.json())

.then(data => {

    cameras = data.All.map(cam => ({

        ps: cam["Name of the PS"],

        name: cam["Name of the Location of the Camera"],

        lat: Number(cam["Lattitude"]),

        lng: Number(cam["Longitude"])

    }));

    loadCameraMarkers();

});

// =====================================================
// LOAD MARKERS //
// =====================================================

function loadCameraMarkers(){

    cameras.forEach(cam => {

        if(
            isNaN(cam.lat) ||
            isNaN(cam.lng)
        ){
            return;
        }

        const marker = L.marker(

            [cam.lat, cam.lng],

            {
                icon:greenIcon
            }

        ).addTo(map);

        marker.bindPopup(`

            <b>${cam.name}</b>

            <br><br>

            ${cam.ps}

        `);

        markers.push({

            marker:marker,
            camera:cam,
            routeColor:null

        });

    });

}

// =====================================================
// BUTTONS
// =====================================================

const showAllBtn =
document.getElementById(
    "showAllBtn"
);

const showNearbyBtn =
document.getElementById(
    "showNearbyBtn"
);

const showTop5Btn =
document.getElementById(
    "showTop5Btn"
);

const showSuggestionsBtn =
document.getElementById(
    "showSuggestionsBtn"
);

// =====================================================
// SHOW ALL CAMS
// =====================================================

showAllBtn.addEventListener(
    "click",
    ()=>{

    markers.forEach(obj=>{

        obj.marker.addTo(map);

        applyCameraBlink(obj);

    });

});

// =====================================================
// SHOW NEARBY CAMS
// =====================================================

showNearbyBtn.addEventListener(
    "click",
    ()=>{

    markers.forEach(obj=>{

        map.removeLayer(
            obj.marker
        );

    });

    nearbyCameraSet.forEach(obj=>{

        obj.marker.addTo(map);

        applyCameraBlink(obj);

    });

});

// =====================================================
// SHOW TOP 5
// =====================================================

showTop5Btn.addEventListener(
    "click",
    ()=>{

    top5Markers.forEach(marker=>{

        if(map.hasLayer(marker)){

            map.removeLayer(marker);

        }

        else{

            marker.addTo(map);

        }

    });

});

// =====================================================
// SHOW SUGGESTIONS
// =====================================================

showSuggestionsBtn.addEventListener(
    "click",
    ()=>{

    suggestedMarkers.forEach(marker=>{

        if(map.hasLayer(marker)){

            map.removeLayer(marker);

        }

        else{

            marker.addTo(map);

        }

    });

});

// =====================================================
// ANALYZE BUTTON
// =====================================================

document
.getElementById("analyzeBtn")
.addEventListener(
    "click",
    async()=>{

    const locationName =
    document.getElementById(
        "locationInput"
    ).value;

    const speed =
    document.getElementById(
        "speedInput"
    ).value;

    const time =
    document.getElementById(
        "timeInput"
    ).value;

    if(
        !locationName ||
        !speed ||
        !time
    ){

        alert(
            "Please fill all fields"
        );

        return;

    }

    try{

 // =====================================================
// FORCE VIJAYAWADA SEARCH
// =====================================================

const searchLocation =
`${locationName}, Vijayawada, Andhra Pradesh, India`;
 
const geoUrl =
`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchLocation)}&limit=1`;

const response =
await fetch(geoUrl);

        const data =
        await response.json();

        if(data.length === 0){

            alert(
                "Location not found"
            );

            return;

        }

        clearPreviousSimulation();

        const theftPoint = {

            lat:Number(data[0].lat),
            lng:Number(data[0].lon)

        };

        map.setView(
            [theftPoint.lat,theftPoint.lng],
            14
        );

        theftMarker =
        L.circleMarker(
            theftPoint,
            {
                radius:10,
                color:'red',
                fillColor:'red',
                fillOpacity:1
            }
        ).addTo(map);

        generatePossibleEscapeRoutes(
            theftPoint
        );

    }

    catch(error){

        console.log(error);

        alert(
            "Error generating routes"
        );

    }

});

// =====================================================
// GENERATE ROUTES
// =====================================================

async function generatePossibleEscapeRoutes(start){

    const speed =
    Number(
        document.getElementById(
            "speedInput"
        ).value
    );

    const timeMinutes =
    Number(
        document.getElementById(
            "timeInput"
        ).value
    );

    const distanceCovered =
    speed * (timeMinutes / 60);

    const radiusMeters =
    distanceCovered * 1000;

    // =====================================================
    // GEOFENCE
    // =====================================================

    const geoFenceCircle =
    L.circle(start, {

        radius: radiusMeters,

        color:'red',

        fillOpacity:0.05

    }).addTo(map);

    allCircles.push(
        geoFenceCircle
    );

    // =====================================================
    // DESTINATIONS
    // =====================================================

    const destinations = [];

    const distanceFactor =
    (radiusMeters / 1000) * 0.01;

    for(
        let layer = 0.3;
        layer <= 1;
        layer += 0.2
    ){

        for(
            let angle = 0;
            angle < 360;
            angle += 20
        ){

            const radians =
            angle * (Math.PI / 180);

            destinations.push({

                lat:
                start.lat +

                (distanceFactor * layer)

                * Math.cos(radians),

                lng:
                start.lng +

                (distanceFactor * layer)

                * Math.sin(radians)

            });

        }

    }

    let totalRoutesGenerated = 0;

    // =====================================================
    // FAST BATCH ROUTING
    // =====================================================

    const batchSize = 8;

    for(

        let batchStart = 0;

        batchStart < destinations.length;

        batchStart += batchSize

    ){

        const batch =
        destinations.slice(
            batchStart,
            batchStart + batchSize
        );

        await Promise.all(

            batch.map(async(dest)=>{

            try{

                const url =

`https://router.project-osrm.org/route/v1/driving/

${start.lng},
${start.lat};

${dest.lng},
${dest.lat}

?alternatives=true
&overview=full
&geometries=geojson`;

                const response =
                await fetch(url);

                const data =
                await response.json();

                if(
                    !data.routes
                ){
                    return;
                }

                for(
                    let r = 0;
                    r < data.routes.length;
                    r++
                ){

                    totalRoutesGenerated++;

                    const currentColor =
                    routeColors[
                        totalRoutesGenerated %
                        routeColors.length
                    ];

                    const route =
                    data.routes[r];

                    const routePoints =
                    route.geometry.coordinates.map(coord=>[

                        coord[1],
                        coord[0]

                    ]);

                    const routeTime =
                    route.duration / 60;

                    // =====================================================
                    // VEHICLE SUITABILITY
                    // =====================================================

                    let suitableText = "";

                    const randomType =
                    Math.floor(
                        Math.random() * 3
                    );

                    if(randomType === 0){

                        suitableText =
                        "2 Wheeler";

                    }

                    else if(randomType === 1){

                        suitableText =
                        "4 Wheeler";

                    }

                    else{

                        suitableText =
                        "2 Wheeler & 4 Wheeler";

                    }

                    // =====================================================
                    // ROUTE
                    // =====================================================

                    const polyline =
                    L.polyline(routePoints, {

                        color:currentColor,

                        weight:5,

                        opacity:0.8

                    }).addTo(map);

                    allPolylines.push(
                        polyline
                    );

                    // =====================================================
                    // TOOLTIP
                    // =====================================================

                    polyline.bindTooltip(

                        `

                        <b>Route ${totalRoutesGenerated}</b>

                        <br>

                        Time :
                        ${routeTime.toFixed(1)} mins

                        <br>

                        Suitable :
                        ${suitableText}

                        `,

                        {

                            permanent:false,
                            sticky:true,
                            direction:'top',
                            className:'route-label'

                        }

                    );

                    // =====================================================
                    // VEHICLE ICONS
                    // =====================================================

                    const middlePoint =
                    routePoints[
                        Math.floor(
                            routePoints.length / 2
                        )
                    ];

                    if(
                        suitableText.includes(
                            "2 Wheeler"
                        )
                    ){

                        L.marker(
                            middlePoint,
                            {
                                icon:bikeIcon
                            }
                        ).addTo(map);

                    }

                    if(
                        suitableText.includes(
                            "4 Wheeler"
                        )
                    ){

                        L.marker(
                            middlePoint,
                            {
                                icon:carIcon
                            }
                        ).addTo(map);

                    }

                    // =====================================================
                    // DETECT CAMERAS
                    // =====================================================

                    detectNearbyCameras(

                        routePoints,

                        currentColor

                    );

                }

            }

            catch(error){

                console.log(error);

            }

        }));

    }

    // =====================================================
    // ANALYSIS
    // =====================================================

    showPredictionInfo(

        speed,

        timeMinutes,

        distanceCovered,

        totalRoutesGenerated

    );

    showPoliceResponseAnalysis(

        distanceCovered,

        totalRoutesGenerated

    ); 

    generateSuggestedInstallations(
        start,
        radiusMeters
    );

}

// =====================================================
// CAMERA DETECTION
// =====================================================

function detectNearbyCameras(

    routePoints,

    routeColor

){

    const nearestCameras = [];

    markers.forEach(obj => {

        for(
            let i = 0;
            i < routePoints.length;
            i += 8
        ){

            const distance =
            map.distance(

                routePoints[i],

                obj.marker.getLatLng()

            );

            if(distance <= 50){

                obj.routeColor =
                routeColor;

                nearbyCameraSet.add(obj);

                applyCameraBlink(obj);

                nearestCameras.push({

                    obj:obj,
                    distance:distance

                });

                break;

            }

        }

    });

    nearestCameras.sort(
        (a,b)=>
        a.distance - b.distance
    );

    const top5 =
    nearestCameras.slice(0,5);

    top5.forEach((cam,index)=>{

        const marker =
        L.marker(

            cam.obj.marker.getLatLng()

        );

        marker.bindTooltip(

            `Top ${index+1} Nearby Camera`,

            {

                permanent:true

            }

        );

        top5Markers.push(marker);

    });

}

// =====================================================
// CAMERA BLINK
// =====================================================

function applyCameraBlink(obj){

    const markerElement =
    obj.marker._icon;

    if(
        markerElement &&
        obj.routeColor
    ){

        markerElement.classList.add(
            "blink-camera"
        );

        markerElement.style.filter =
        `drop-shadow(
            0 0 10px ${obj.routeColor}
        )`;

    }

}

// =====================================================
// SUGGEST INSTALLATIONS
// =====================================================

function generateSuggestedInstallations(

    start,

    radiusMeters

){

    const suggestionPoints = [

        [start.lat + 0.01, start.lng + 0.01],
        [start.lat - 0.01, start.lng - 0.01],
        [start.lat + 0.015, start.lng - 0.008]

    ];

    suggestionPoints.forEach(point=>{

        const marker =
        L.circleMarker(point,{

            radius:8,
            color:'yellow',
            fillColor:'yellow',
            fillOpacity:1

        });

        marker.bindTooltip(

            "Suggested CCTV Installation",

            {
                permanent:true
            }

        );

        suggestedMarkers.push(
            marker
        );

    });

}

// =====================================================
// ANALYSIS
// =====================================================

function showPredictionInfo(

    speed,

    timeMinutes,

    distanceCovered,

    totalRoutes

){

    document.getElementById(
        "predictionInfo"
    ).innerHTML = `

    <b>Suspect Speed :</b>
    ${speed} km/h

    <br><br>

    <b>Time Elapsed :</b>
    ${timeMinutes} mins

    <br><br>

    <b>Reachable Distance :</b>
    ${distanceCovered.toFixed(2)} km

    <br><br>

    <b>Total Possible Escape Routes :</b>
    ${totalRoutes}

    `;

}

// =====================================================
// RESPONSE ANALYSIS
// =====================================================

function showPoliceResponseAnalysis(

    distanceCovered,

    totalRoutes

){

    const bikeRoutes =
    Math.ceil(totalRoutes * 0.85);

    const carRoutes =
    Math.ceil(totalRoutes * 0.60);

    document.getElementById(
        "responseInfo"
    ).innerHTML = `

    <b>Two Wheeler Police</b>

    <br>

    Reachable Routes :
    ${bikeRoutes}

    <br><br>

    <b>Four Wheeler Police</b>

    <br>

    Reachable Routes :
    ${carRoutes}

    `;

}

// =====================================================
// CLEAR
// =====================================================

function clearPreviousSimulation(){

    allPolylines.forEach(layer=>{

        map.removeLayer(layer);

    });

    allPolylines = [];

    allCircles.forEach(circle=>{

        map.removeLayer(circle);

    });

    allCircles = [];

    nearbyCameraSet.clear();

    top5Markers.forEach(marker=>{

        map.removeLayer(marker);

    });

    top5Markers = [];

    suggestedMarkers.forEach(marker=>{

        map.removeLayer(marker);

    });

    suggestedMarkers = [];

    markers.forEach(obj=>{

        obj.routeColor = null;

        const markerElement =
        obj.marker._icon;

        if(markerElement){

            markerElement.classList.remove(
                "blink-camera"
            );

            markerElement.style.filter =
            "";

        }

    });

    if(theftMarker){

        map.removeLayer(
            theftMarker
        );

    }

}

// =====================================================
// RESET
// =====================================================

document
.getElementById('resetBtn')
.addEventListener('click',()=>{

    location.reload();

});
