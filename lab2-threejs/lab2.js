import * as THREE from 'three';

var container;
var camera, scene, renderer;
var mouseX = 0,
    mouseY = 0;
var windowHalfX = window.innerWidth / 2;
var windowHalfY = window.innerHeight / 2;

// Object3D ("Group") nodes and Mesh nodes
var sceneRoot = new THREE.Group();
var earthSpin = new THREE.Group();
var earthRot = new THREE.Group();
var earthGroup = new THREE.Group();
var moonGroup = new THREE.Group();
var moonSpin = new THREE.Group();
var sunSpin = new THREE.Group();
var sunRot = new THREE.Group();
var nepRot= new THREE.Group();
var napGroup = new THREE.Group();
var earthMesh;

var animation = true;

function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onDocumentMouseMove(event) {
    // mouseX, mouseY are in the range [-1, 1]
    mouseX = (event.clientX - windowHalfX) / windowHalfX;
    mouseY = (event.clientY - windowHalfY) / windowHalfY;
}


function createSceneGraph() {
    scene = new THREE.Scene();

    // Top-level node
    scene.add(sceneRoot);

    
    // Sun mesh

    const geometrySun = new THREE.SphereGeometry(1.5, 32, 32); // Adjust the size of the Sun
    const materialSun = new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load('tex/2k_sun.jpg') });
    const sunMesh = new THREE.Mesh(geometrySun, materialSun);

    // Sun rotation group
    const sunRotationGroup = new THREE.Group();
    sunSpin.add(sunMesh);
    sunRotationGroup.add(sunSpin);
    
    sunRotationGroup.add(sunRot); // global rotation för objekt kring solen

   const sunLight = new THREE.PointLight(0xffffff, 1, 100);
  sunLight.position.set(0, 0, 0);
  sunMesh.add(sunLight);
    
    // Earth rotation group
    earthSpin.add(earthMesh);
   earthGroup.add(earthSpin); // rotation egen axel
   earthGroup.add(earthRot); // rotation objekt runt
   earthRot.add(moonGroup);
   sunRot.add(earthGroup);
   // Moon orbit group
  

// Moon mesh
const geometryMoon = new THREE.SphereGeometry(0.3, 32, 32);
const materialMoon = new THREE.MeshLambertMaterial({ map: new THREE.TextureLoader().load('tex/2k_moon.jpg') });
const moonMesh = new THREE.Mesh(geometryMoon, materialMoon);

//neptunes mesh
const geometryNep = new THREE.SphereGeometry(0.3, 32, 32);
const materialNep = new THREE.MeshLambertMaterial({ map: new THREE.TextureLoader().load('tex/2k_neptune.jpg') });
const nepMesh = new THREE.Mesh(geometryNep, materialNep);
 
nepRot.add(nepMesh);
napGroup.add(nepRot); 

moonSpin.add(moonMesh);
moonGroup.add(moonSpin);

sunSpin.add(napGroup);

// positionenra för objekten relativt till sin parent
napGroup.position.set(3,0.0 ,0.0);
moonGroup.position.set(2.5, 0.0, 0.0);
earthGroup.position.set(5.0, 0.0, 0.0);

   
   // lägg till allt i scenen 
    sceneRoot.add(sunRotationGroup);
  
 const ambientLight = new THREE.AmbientLight(0x202020);
 scene.add(ambientLight);
}

function init() {
    container = document.getElementById('container');

    camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 5;
    
    var texloader = new THREE.TextureLoader();
    
    const specularMapTexture = new THREE.TextureLoader().load('tex/2k_earth_specular_map.jpg');
    // Earth mesh
    var geometryEarth = new THREE.SphereGeometry(1, 15, 15);
   

    var materialEarth = new THREE.MeshBasicMaterial();
    materialEarth.combine = 0;
    materialEarth.needsUpdate = true;
    materialEarth.wireframe = false;    

    const earthTexture = texloader.load('tex/2k_earth_daymap.jpg');
    materialEarth.map = earthTexture;
    

    // Task 7: material using custom Vertex Shader and Fragment Shader
    
    var uniforms = THREE.UniformsUtils.merge([
        {
            colorTexture: { value: new THREE.Texture() },
            specularMap: { value: specularMapTexture },
            // ... existing uniforms ...
        },
        THREE.UniformsLib["lights"]
    ]);

   
    const shaderMaterial = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: document.getElementById('vertexShader').textContent.trim(),
        fragmentShader: document.getElementById('fragmentShader').textContent.trim(),
        lights: true
    });

    shaderMaterial.uniforms.colorTexture.value = earthTexture;
    
   
    earthMesh = new THREE.Mesh(geometryEarth, shaderMaterial);

    createSceneGraph();

    renderer = new THREE.WebGLRenderer();
    renderer.setClearColor(0x000000);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);

    container.appendChild(renderer.domElement);

    document.addEventListener('mousemove', onDocumentMouseMove, false);
    window.addEventListener('resize', onWindowResize, false);

    var checkBoxAnim = document.getElementById('animation');
    animation = checkBoxAnim.checked;
    checkBoxAnim.addEventListener('change', (event) => {
        animation = event.target.checked;
    });

    var checkBoxWireframe = document.getElementById('wireframe');
    earthMesh.material.wireframe = checkBoxWireframe.checked;
    checkBoxWireframe.addEventListener('change', (event) => {
        earthMesh.material.wireframe = event.target.checked;
    });
}

function render() {
    // Set up the camera
    camera.position.x = mouseX * 10;
    camera.position.y = -mouseY * 10;
    camera.lookAt(scene.position);

    // Perform animations
    if (animation) {
        
        // Earth rotation around its axis
        earthSpin.rotation.z = 23.44 * Math.PI / 180.0;
        earthSpin.rotation.y += (2 * Math.PI)/60;


//månens snurr
        earthRot.rotation.y += (2 * Math.PI) / 27.3 / 60;// 365 seconds

      
        
        

       //solens snurr runt sin axis
        sunSpin.rotation.y  += (2 * Math.PI) / 25 / 60; 
        
        //jordens snurr runt solen
        sunRot.rotation.y  += (2* Math.PI)/(365*60); 
      
    }

    // Render the scene
    renderer.render(scene, camera);
}

function animate() {
   
    requestAnimationFrame(animate); // Request to be called again for next frame
    render();
}

init(); // Set up the scene
animate(); // Enter an infinite loop