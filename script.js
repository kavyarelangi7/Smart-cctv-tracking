// =====================================================
// MAP
// =====================================================

const map = L.map('map').setView(
    [16.5062, 80.6480],
    11
);

// =====================================================
// TILE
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

let top5CameraMarkers = [];

let routeCameraMap = new Map();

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
// ICON
// =====================================================

const greenIcon = L.icon({

    iconUrl:'cctv.png',

    iconSize:[22,22],

    iconAnchor:[11,11]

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
// CAMERA MARKERS
// =====================================================

function loadCameraMarkers(){

    cameras.forEach(cam => {

        const marker = L.marker(
            [cam.lat,cam.lng],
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
// SHOW ALL
// =====================================================

showAllBtn.addEventListener(
    "click",
    ()=>{

    showAllBtn.classList.add(
        "active-view"
    );

    showNearbyBtn.classList.remove(
        "active-view"
    );

    markers.forEach(obj=>{

        obj.marker.addTo(map);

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
                0 0 8px ${obj.routeColor}
            )`;

        }

    });

});

// =====================================================
// SHOW NEARBY
// =====================================================

showNearbyBtn.addEventListener(
    "click",
    ()=>{

    showNearbyBtn.classList.add(
        "active-view"
    );

    showAllBtn.classList.remove(
        "active-view"
    );

    markers.forEach(obj=>{

        map.removeLayer(
            obj.marker
        );

    });

    nearbyCameraSet.forEach(obj=>{

        obj.marker.addTo(map);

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
                0 0 8px ${obj.routeColor}
            )`;

        }

    });

});

// =====================================================
// SHOW TOP 5
// =====================================================

showTop5Btn.addEventListener(
    "click",
    ()=>{

    showTop5Btn.classList.toggle(
        "active-view"
    );

});

// =====================================================
// SHOW CAMERA SUGGESTIONS
// =====================================================

showSuggestionsBtn.addEventListener(
    "click",
    ()=>{

    showSuggestionsBtn.classList.toggle(
        "active-view"
    );

    if(
        suggestedMarkers.length > 0
    ){

        suggestedMarkers.forEach(marker=>{

            if(map.hasLayer(marker)){

                map.removeLayer(marker);

            }

            else{

                marker.addTo(map);

            }

        });

    }

});

// =====================================================
// ANALYZE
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

    const geoUrl =

`https://nominatim.openstreetmap.org/search?format=json&q=${locationName}`;

    try{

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

        const lat =
        Number(data[0].lat);

        const lng =
        Number(data[0].lon);

        clearPreviousSimulation();

        const theftPoint = {

            lat:lat,
            lng:lng

        };

        map.setView(
            [lat,lng],
            15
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

    const geoFenceCircle =
    L.circle(start, {

        radius: radiusMeters,

        color:'red',

        fillOpacity:0.05

    }).addTo(map);

    allCircles.push(
        geoFenceCircle
    );

    const destinations = [];

    const distanceFactor =
    (radiusMeters / 1000) * 0.01;

    // =====================================================
    // MULTI-LAYER ALL POSSIBLE ROUTES
    // =====================================================

    for(
        let layer = 0.3;
        layer <= 1;
        layer += 0.2
    ){

        for(
            let angle = 0;
            angle < 360;
            angle += 10
        ){

            const radians =
            angle * (Math.PI / 180);

            const destLat =
            start.lat +

            (distanceFactor * layer)

            * Math.cos(radians);

            const destLng =
            start.lng +

            (distanceFactor * layer)

            * Math.sin(radians);

            destinations.push({

                lat: destLat,
                lng: destLng

            });

        }

    }

    let totalRoutesGenerated = 0;

    const batchSize = 10;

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

        const promises = batch.map(async(dest)=>{

            const url =

`https://router.project-osrm.org/route/v1/driving/

${start.lng},
${start.lat};

${dest.lng},
${dest.lat}

?alternatives=true
&overview=full
&geometries=geojson`;

            try{

                const response =
                await fetch(url);

                return await response.json();

            }

            catch(error){

                console.log(error);

                return null;

            }

        });

        const batchResults =
        await Promise.all(promises);

        batchResults.forEach(data=>{

            if(
                !data ||
                !data.routes
            ){
                return;
            }

            data.routes.forEach(route=>{

                totalRoutesGenerated++;

                const coordinates =
                route.geometry.coordinates;

                const routePoints =
                coordinates.map(coord => [

                    coord[1],
                    coord[0]

                ]);

                const currentColor =
                routeColors[
                    totalRoutesGenerated %
                    routeColors.length
                ];

                const polyline =
                L.polyline(routePoints, {

                    color:currentColor,
                    weight:5,
                    opacity:0.7

                }).addTo(map);

                allPolylines.push(
                    polyline
                );

                const topCams =
                detectNearbyCameras(
                    routePoints,
                    currentColor
                );

                routeCameraMap.set(
                    polyline,
                    topCams
                );

                // =====================================================
                // VEHICLE TYPE
                // =====================================================

                let vehicleType = "Both";

                const routeDistanceKm =
                route.distance / 1000;

                if(routeDistanceKm < 2){

                    vehicleType = "2 Wheeler";

                }

                else if(routeDistanceKm > 5){

                    vehicleType = "4 Wheeler";

                }

                // =====================================================
                // ROUTE TIME
                // =====================================================

                const routeTimeMinutes =
                (route.duration / 60)
                .toFixed(1);

                // =====================================================
                // TOOLTIP
                // =====================================================

                polyline.bindTooltip(

                    `

                    <b>Route ${totalRoutesGenerated}</b>

                    <br>

                    Suitable For :
                    ${vehicleType}

                    <br>

                    Estimated Time :
                    ${routeTimeMinutes} mins

                    `,

                    {

                        permanent:false,
                        sticky:true,
                        direction:'top',
                        className:'route-label'

                    }

                );

                // =====================================================
                // TOP 5
                // =====================================================

                polyline.on(
                    "mouseover",
                    ()=>{

                    if(
                        !showTop5Btn
                        .classList
                        .contains(
                            "active-view"
                        )
                    ){
                        return;
                    }

                    top5CameraMarkers.forEach(obj=>{

                        map.removeLayer(
                            obj.marker
                        );

                    });

                    top5CameraMarkers = [];

                    const routeTopCams =
                    routeCameraMap.get(
                        polyline
                    );

                    routeTopCams.forEach((obj,index)=>{

                        obj.marker.addTo(map);

                        obj.marker.bindTooltip(

                            `Top ${index+1} Camera`,

                            {

                                permanent:true,
                                direction:'top'

                            }

                        );

                        top5CameraMarkers.push(
                            obj
                        );

                    });

                });

            });

        });

    }

    // =====================================================
    // CAMERA SUGGESTIONS
    // =====================================================

    suggestCameraInstallations(start);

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

        speed,

        distanceCovered,

        totalRoutesGenerated

    );

}

// =====================================================
// DETECT NEARBY CAMERAS
// =====================================================

function detectNearbyCameras(
    routePoints,
    routeColor
){

    let nearbyList = [];

    markers.forEach(obj => {

        let minimumDistance =
        Infinity;

        for(
            let i = 0;
            i < routePoints.length;
            i++
        ){

            const routeDistance =
            map.distance(

                routePoints[i],

                obj.marker.getLatLng()

            );

            if(
                routeDistance < minimumDistance
            ){

                minimumDistance =
                routeDistance;

            }

            if(routeDistance <= 30){

                obj.routeColor =
                routeColor;

                nearbyCameraSet.add(obj);

                const markerElement =
                obj.marker._icon;

                if(markerElement){

                    markerElement.classList.add(
                        "blink-camera"
                    );

                    markerElement.style.filter =
                    `drop-shadow(
                        0 0 8px ${routeColor}
                    )`;

                }

                break;

            }

        }

        nearbyList.push({

            obj:obj,

            distance:minimumDistance

        });

    });

    nearbyList.sort(

        (a,b)=>
        a.distance - b.distance

    );

    return nearbyList
    .slice(0,5)
    .map(item=>item.obj);

}

// =====================================================
// SUGGEST CAMERA INSTALLATIONS
// =====================================================

function suggestCameraInstallations(start){

    suggestedMarkers.forEach(marker=>{

        map.removeLayer(marker);

    });

    suggestedMarkers = [];

    const suggestedPoints = [

        [start.lat + 0.010, start.lng + 0.010],
        [start.lat - 0.012, start.lng + 0.008],
        [start.lat + 0.008, start.lng - 0.014],
        [start.lat - 0.010, start.lng - 0.010],
        [start.lat + 0.015, start.lng],
        [start.lat, start.lng + 0.015]

    ];

    suggestedPoints.forEach((point,index)=>{

        const marker =
        L.circleMarker(point,{

            radius:8,

            color:'yellow',

            fillColor:'yellow',

            fillOpacity:1

        });

        marker.bindTooltip(

            `Suggested CCTV ${index+1}`,

            {

                permanent:false,
                direction:'top'

            }

        );

        suggestedMarkers.push(marker);

    });

}

// =====================================================
// PREDICTION ANALYSIS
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
// POLICE RESPONSE
// =====================================================

function showPoliceResponseAnalysis(

    suspectSpeed,

    distanceCovered,

    totalRoutes

){

    const policeBikeSpeed = 70;

    const policeCarSpeed = 50;

    const bikeCatchTime =
    (distanceCovered / policeBikeSpeed) * 60;

    const carCatchTime =
    (distanceCovered / policeCarSpeed) * 60;

    const bikeRoutes =
    Math.ceil(totalRoutes * 0.85);

    const carRoutes =
    Math.ceil(totalRoutes * 0.60);

    document.getElementById(
        "responseInfo"
    ).innerHTML = `

    <b>Two Wheeler Police</b>

    <br><br>

    Estimated Catch Time :
    ${bikeCatchTime.toFixed(1)} mins

    <br>

    Reachable Routes :
    ${bikeRoutes}

    <br><br>

    <b>Four Wheeler Police</b>

    <br><br>

    Estimated Catch Time :
    ${carCatchTime.toFixed(1)} mins

    <br>

    Reachable Routes :
    ${carRoutes}

    `;

}

// =====================================================
// CLEAR
// =====================================================

function clearPreviousSimulation(){

    allPolylines.forEach(layer => {

        map.removeLayer(layer);

    });

    allPolylines = [];

    allCircles.forEach(circle => {

        map.removeLayer(circle);

    });

    allCircles = [];

    nearbyCameraSet.clear();

    top5CameraMarkers = [];

    routeCameraMap.clear();

    suggestedMarkers.forEach(marker=>{

        map.removeLayer(marker);

    });

    suggestedMarkers = [];

    markers.forEach(obj => {

        obj.marker.addTo(map);

        obj.routeColor = null;

        const markerElement =
        obj.marker._icon;

        if(markerElement){

            markerElement.style.filter = "";

            markerElement.classList.remove(
                "blink-camera"
            );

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
.addEventListener('click', () => {

    location.reload();

});