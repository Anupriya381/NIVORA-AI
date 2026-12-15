import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// ===============================
// FIREBASE CONFIGURATION
// ===============================

const firebaseConfig = {
    apiKey: "AIzaSyDBEiX_9V0tgruXrcK6tg3xGiT_-pkNCTk",
    authDomain: "civicmind-ai-3b1f4.firebaseapp.com",
    projectId: "civicmind-ai-3b1f4",
    storageBucket: "civicmind-ai-3b1f4.firebasestorage.app",
    messagingSenderId: "489952281304",
    appId: "1:489952281304:web:a9677eabb226501a460dad"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log("🔥 Firebase Connected Successfully!");


// ===============================
// COMPLAINT FORM
// ===============================

const complaintForm = document.getElementById("complaintForm");

complaintForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name =
        document.querySelector('input[placeholder="Full Name"]').value;

    const mobile =
        document.getElementById("mobile").value;

    const location =
        document.querySelector('input[placeholder="Location"]').value;

    const category =
        document.getElementById("category").value;

    const description =
        document.querySelector("textarea").value;

    const imageInput = document.getElementById("evidenceImage");
    const imageFile = imageInput.files[0];


    // ===============================
    // BASIC AI ANALYSIS
    // ===============================

    const submitButton = document.querySelector("button[type='submit']");

    document.getElementById("loading").style.display = "block";
    
    if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerText = "🤖 AI Analyzing...";
    }

    const formData = new FormData();
    formData.append("category", category);
    formData.append("location", location);
    formData.append("description", description);
    
    if (imageFile) {
        formData.append("image", imageFile);
    }
    
    const aiResponse = await fetch(
        "http://localhost:3000/api/analyze-complaint",
        
        {
            method: "POST",
            body: formData
        }
    );
    
    if (!aiResponse.ok) {
        throw new Error("AI server failed");
    }
    
    const aiResult = await aiResponse.json();
    
    let priority = aiResult.priority;
    let department = aiResult.department;
    let resolution = aiResult.estimatedResolution;
    let aiReason = aiResult.reason;


    // ===============================
    // COMPLAINT ID
    // ===============================

    const complaintId =
        "NV-" + Date.now();


    // ===============================
    // SHOW AI LOADING
    // ===============================

    document.getElementById("loading").style.display = "block";


    try {

        // ===============================
        // SAVE COMPLAINT TO FIREBASE
        // ===============================

        await addDoc(collection(db, "complaints"), {

            complaintId: complaintId,

            name: name,

            mobile: mobile,

            location: location,

            category: category,

            description: description,

            priority: priority,

            department: department,

            estimatedResolution: resolution,

            status: "AI Processing",

            aiReason: aiReason,

            actionTaken: "",

            createdAt: new Date(),

        });


        // ===============================
        // LOCAL STORAGE
        // ===============================

        localStorage.setItem(
            "complaintId",
            complaintId
        );

        localStorage.setItem(
            "complaintCategory",
            category
        );

        localStorage.setItem(
            "complaintLocation",
            location
        );

        localStorage.setItem(
            "complaintPriority",
            priority
        );

        localStorage.setItem("complaintDepartment", department);
        localStorage.setItem("complaintResolution", resolution);
        localStorage.setItem("aiReason", aiReason);

        localStorage.setItem(
            "complaintDepartment",
            department
        );

        localStorage.setItem(
            "complaintResolution",
            resolution
        );

        localStorage.setItem(
            "complaintStatus",
            "AI Processing"
        );


        // ===============================
        // SUCCESS
        // ===============================

        document.getElementById("loading").style.display = "none";

        document.getElementById(
            "successMessage"
        ).style.display = "block";

        document.getElementById(
            "dashboardBtn"
        ).style.display = "block";


        alert(
            "Complaint Submitted Successfully!\n\n" +
            "Complaint ID: " + complaintId + "\n" +
            "Priority: " + priority + "\n" +
            "Department: " + department + "\n" +
            "Estimated Resolution: " + resolution
        );


        // Reset form

        complaintForm.reset();


    }

    catch(error) {

        console.error(
            "Firebase Error:",
            error
        );

        document.getElementById(
            "loading"
        ).style.display = "none";


        alert(
            "❌ Complaint could not be saved.\n\n" +
            "Please check Firebase configuration and Firestore rules."
        );

    }

});


// ===============================
// VOICE ASSISTANT
// ===============================

const voiceButton =
    document.getElementById("voiceAssistantBtn");

const voiceStatus =
    document.getElementById("voiceStatus");

let voiceStep = 0;


function startVoiceRecognition() {

    if (!("webkitSpeechRecognition" in window)) {

        voiceStatus.innerText =
            "❌ Voice recognition is not supported.";

        return;
    }


    const recognition =
        new webkitSpeechRecognition();

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;


    recognition.onresult = function(event) {

        const spokenText =
            event.results[0][0].transcript.trim();

        handleVoiceAnswer(spokenText);

    };


    recognition.onerror = function(event) {

        voiceStatus.innerText =
            "❌ Voice Error: " + event.error;

    };


    recognition.start();

}


function handleVoiceAnswer(spokenText) {


    // NAME

    if (voiceStep === 0) {

        document.querySelector(
            'input[placeholder="Full Name"]'
        ).value = spokenText;


        voiceStatus.innerText =
            "✅ Name captured: " + spokenText;


        voiceStep = 1;


        setTimeout(function() {

            voiceStatus.innerText =
                "🎤 Please say your mobile number.";

            startVoiceRecognition();

        }, 1000);

    }


    // MOBILE

    else if (voiceStep === 1) {

        const mobile =
            spokenText.replace(/\D/g, "");


        document.getElementById(
            "mobile"
        ).value = mobile;


        voiceStatus.innerText =
            "✅ Mobile number captured.";


        voiceStep = 2;


        setTimeout(function() {

            voiceStatus.innerText =
                "🎤 Please say your location.";

            startVoiceRecognition();

        }, 1000);

    }


    // LOCATION

    else if (voiceStep === 2) {

        document.querySelector(
            'input[placeholder="Location"]'
        ).value = spokenText;


        voiceStatus.innerText =
            "✅ Location captured: " + spokenText;


        voiceStep = 3;


        setTimeout(function() {

            voiceStatus.innerText =
                "🎤 Please say your complaint category.";

            startVoiceRecognition();

        }, 1000);

    }


    // CATEGORY

    else if (voiceStep === 3) {

        const category =
            spokenText.toLowerCase();


        let selectedCategory = "";


        if (category.includes("road")) {

            selectedCategory =
                "Road Damage";

        }

        else if (category.includes("garbage")) {

            selectedCategory =
                "Garbage";

        }

        else if (
            category.includes("water") ||
            category.includes("leak")
        ) {

            selectedCategory =
                "Water Leakage";

        }

        else if (
            category.includes("street") ||
            category.includes("light")
        ) {

            selectedCategory =
                "Street Light";

        }

        else if (category.includes("drain")) {

            selectedCategory =
                "Drainage";

        }

        else {

            selectedCategory =
                "Others";

        }


        document.getElementById(
            "category"
        ).value = selectedCategory;


        voiceStatus.innerText =
            "✅ Category selected: " +
            selectedCategory;


        voiceStep = 4;


        setTimeout(function() {

            voiceStatus.innerText =
                "🎤 Please describe your complaint.";

            startVoiceRecognition();

        }, 1000);

    }


    // DESCRIPTION

    else if (voiceStep === 4) {

        document.querySelector(
            "textarea"
        ).value = spokenText;


        voiceStatus.innerText =
            "✅ Complaint description captured.";


        voiceStep = 5;


        setTimeout(function() {

            voiceStatus.innerText =
                "✅ All details captured. Please click Submit Complaint.";

        }, 500);

    }

}


// VOICE BUTTON

voiceButton.addEventListener(
    "click",
    function() {

        voiceStep = 0;

        voiceStatus.innerText =
            "🎤 Listening... Please say your name.";

        startVoiceRecognition();

    }
);