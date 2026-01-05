/**
 * Dimmer Module for 360 Viewer
 * WebSocket-connected light dimmer control
 */

class DimmerModule {
    constructor(options = {}) {
        this.options = {
            wsUrl: options.wsUrl || "wss://demo.lumihomepro1.com/api/websocket",
            token: options.token || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiIzNGNlNThiNDk1Nzk0NDVmYjUxNzE2NDA0N2Q0MGNmZCIsImlhdCI6MTc2NTM0NzQ5MSwiZXhwIjoyMDgwNzA3NDkxfQ.Se5PGwx0U9aqyVRnD1uwvCv3F-aOE8H53CKA5TqsV7U",
            lightEntityId: options.lightEntityId || "light.pantry_cct_lighr_exp_room_entrance_light",
            hotspotContainerId: options.hotspotContainerId || "dimmerHotspotContainer",
            modalId: options.modalId || "dimmerModal"
        };
        
        this.ws = null;
        this.isOn = false;
        this.ready = false;
        this.currentBrightness = 50;
        this.hotspots = [];
        
        this.init();
    }
    
    init() {
        this.createDimmerElements();
        this.setupEventListeners();
        this.connectWebSocket();
    }
    
    createDimmerElements() {
        // Modal already exists in HTML, just ensure it's there
        const modal = document.getElementById(this.options.modalId);
        if (!modal) {
            console.error('Dimmer modal not found in HTML');
        }
    }
    
    setupEventListeners() {
        const closeModalBtn = document.getElementById('dimmerCloseModal');
        const brightnessSlider = document.getElementById('dimmerBrightnessSlider');
        const brightnessValue = document.getElementById('dimmerBrightnessValue');
        
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => this.closeBrightnessModal());
        }
        
        if (brightnessSlider && brightnessValue) {
            // Update brightness value display while dragging
            brightnessSlider.addEventListener('input', (e) => {
                this.currentBrightness = parseInt(e.target.value);
                brightnessValue.textContent = `${this.currentBrightness}%`;
            });
            
            // Update brightness when slider is released
            brightnessSlider.addEventListener('change', (e) => {
                this.currentBrightness = parseInt(e.target.value);
                brightnessValue.textContent = `${this.currentBrightness}%`;
                this.updateBrightness(this.currentBrightness);
            });
        }
        
        // Close modal when clicking outside
        const modal = document.getElementById(this.options.modalId);
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeBrightnessModal();
                }
            });
        }
        
        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isModalOpen()) {
                this.closeBrightnessModal();
            }
        });
    }
    
    connectWebSocket() {
        this.ws = new WebSocket(this.options.wsUrl);
        
        this.ws.onopen = () => {
            console.log("Dimmer WebSocket connected");
            this.ws.send(JSON.stringify({ 
                type: "auth", 
                access_token: this.options.token 
            }));
        };
        
        this.ws.onmessage = (e) => {
            const data = JSON.parse(e.data);
            
            if (data.type === "auth_ok") {
                console.log("Dimmer authentication successful");
                this.ready = true;
                this.enableAllHotspots();
                
                // Get initial state
                setTimeout(() => {
                    this.ws.send(JSON.stringify({
                        id: 1,
                        type: "get_states"
                    }));
                    
                    // Subscribe to changes
                    setTimeout(() => {
                        this.ws.send(JSON.stringify({
                            id: 2,
                            type: "subscribe_events",
                            event_type: "state_changed"
                        }));
                    }, 100);
                }, 100);
            }
            else if (data.type === "result" && data.id === 1) {
                if (data.success && data.result) {
                    const light = data.result.find(e => e.entity_id === this.options.lightEntityId);
                    if (light) {
                        this.isOn = light.state === "on";
                        if (light.attributes && light.attributes.brightness) {
                            this.currentBrightness = Math.round((light.attributes.brightness / 255) * 100);
                        } else {
                            this.currentBrightness = 0;
                        }
                        
                        this.updateBrightnessSlider(this.currentBrightness);
                        this.updateAllHotspotUI();
                    }
                }
            }
            else if (data.type === "event" && data.event?.event_type === "state_changed") {
                if (data.event.data.entity_id === this.options.lightEntityId) {
                    this.isOn = data.event.data.new_state.state === "on";
                    if (data.event.data.new_state.attributes && data.event.data.new_state.attributes.brightness) {
                        this.currentBrightness = Math.round((data.event.data.new_state.attributes.brightness / 255) * 100);
                        this.updateBrightnessSlider(this.currentBrightness);
                    }
                    this.updateAllHotspotUI();
                }
            }
        };
        
        this.ws.onerror = (error) => {
            console.error("Dimmer WebSocket error:", error);
            this.disableAllHotspots();
        };
        
        this.ws.onclose = () => {
            console.log("Dimmer WebSocket disconnected");
            this.ready = false;
            this.disableAllHotspots();
            setTimeout(() => this.connectWebSocket(), 3000);
        };
    }
    
    createHotspot(yaw, pitch, title = "Light Control") {
        const hotspotContainer = document.getElementById(this.options.hotspotContainerId);
        if (!hotspotContainer) {
            console.error('Hotspot container not found');
            return null;
        }
        
        // Create hotspot element
        const hotspot = document.createElement('div');
        hotspot.className = 'dimmer-hotspot';
        hotspot.setAttribute('data-dimmer-hotspot', 'true');
        
        // Create icon
        const icon = document.createElement('i');
        icon.className = 'fas fa-lightbulb dimmer-icon';
        hotspot.appendChild(icon);
        
        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'dimmer-hotspot-tooltip';
        tooltip.textContent = title;
        hotspot.appendChild(tooltip);
        
        // Add click event
        hotspot.addEventListener('click', () => {
            this.openBrightnessModal();
        });
        
        // Make draggable
        this.makeDraggable(hotspot);
        
        // Store reference
        const hotspotData = {
            element: hotspot,
            yaw: yaw,
            pitch: pitch,
            title: title
        };
        
        this.hotspots.push(hotspotData);
        hotspotContainer.appendChild(hotspot);
        
        // Update UI
        this.updateHotspotUI(hotspotData);
        
        return hotspotData;
    }
    
    makeDraggable(element) {
        let isDrag = false, startX, startY, origX, origY;
        
        element.style.cursor = 'grab';
        
        element.addEventListener('mousedown', e => {
            isDrag = true;
            startX = e.clientX;
            startY = e.clientY;
            origX = element.offsetLeft;
            origY = element.offsetTop;
            element.style.cursor = 'grabbing';
            e.stopPropagation();
        });
        
        window.addEventListener('mousemove', e => {
            if (!isDrag) return;
            let dx = e.clientX - startX;
            let dy = e.clientY - startY;
            element.style.left = (origX + dx) + "px";
            element.style.top = (origY + dy) + "px";
        });
        
        window.addEventListener('mouseup', () => {
            isDrag = false;
            element.style.cursor = 'grab';
        });
    }
    
    updateHotspotUI(hotspotData) {
        const hotspot = hotspotData.element;
        const icon = hotspot.querySelector('.dimmer-icon');
        
        if (this.isOn) {
            hotspot.classList.add('on');
            if (icon) {
                icon.classList.remove('fa-lightbulb');
                icon.classList.add('fa-solid', 'fa-lightbulb');
            }
        } else {
            hotspot.classList.remove('on');
            if (icon) {
                icon.classList.remove('fa-solid', 'fa-lightbulb');
                icon.classList.add('fa-lightbulb');
            }
        }
        
        if (this.ready) {
            hotspot.classList.remove('disabled');
        } else {
            hotspot.classList.add('disabled');
        }
    }
    
    updateAllHotspotUI() {
        this.hotspots.forEach(hotspot => {
            this.updateHotspotUI(hotspot);
        });
    }
    
    enableAllHotspots() {
        this.hotspots.forEach(hotspot => {
            hotspot.element.classList.remove('disabled');
        });
    }
    
    disableAllHotspots() {
        this.hotspots.forEach(hotspot => {
            hotspot.element.classList.add('disabled');
        });
    }
    
    openBrightnessModal() {
        if (!this.ready) {
            console.log("Dimmer not ready");
            return;
        }
        
        const modal = document.getElementById(this.options.modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }
    
    closeBrightnessModal() {
        const modal = document.getElementById(this.options.modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    isModalOpen() {
        const modal = document.getElementById(this.options.modalId);
        return modal && modal.style.display === 'flex';
    }
    
    updateBrightnessSlider(brightness) {
        const slider = document.getElementById('dimmerBrightnessSlider');
        const value = document.getElementById('dimmerBrightnessValue');
        
        if (slider) {
            slider.value = brightness;
        }
        if (value) {
            value.textContent = `${brightness}%`;
        }
    }
    
    updateBrightness(brightness) {
        if (!this.ready || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
            console.log("Dimmer not ready to update brightness");
            return;
        }
        
        const haBrightness = Math.round((brightness / 100) * 255);
        
        this.ws.send(JSON.stringify({
            id: Date.now(),
            type: "call_service",
            domain: "light",
            service: "turn_on",
            service_data: {
                entity_id: this.options.lightEntityId,
                brightness: haBrightness
            }
        }));
        
        console.log(`Dimmer brightness updated to ${brightness}% (${haBrightness})`);
        
        // Update UI if light was off
        if (!this.isOn) {
            this.isOn = true;
            this.updateAllHotspotUI();
        }
    }
    
    // Method to position hotspot in 3D space (called from main viewer)
    positionHotspot(hotspotElement, yaw, pitch) {
        // This would be called by the main viewer to position the hotspot
        // in 3D space. For now, we'll just store the coordinates.
        const hotspot = this.hotspots.find(h => h.element === hotspotElement);
        if (hotspot) {
            hotspot.yaw = yaw;
            hotspot.pitch = pitch;
        }
    }
    
    // Cleanup method
    destroy() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.close();
        }
        
        // Remove all hotspots
        this.hotspots.forEach(hotspot => {
            if (hotspot.element.parentNode) {
                hotspot.element.parentNode.removeChild(hotspot.element);
            }
        });
        
        this.hotspots = [];
    }
}

// Create global instance
window.DimmerModule = DimmerModule;