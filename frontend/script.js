document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('prediction-form');
    const formContainer = document.querySelector('.form-container');
    const resultContainer = document.getElementById('result-container');
    const yieldAmount = document.getElementById('yield-amount');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.querySelector('.btn-text');
    const loader = document.querySelector('.loader');
    const resetBtn = document.getElementById('reset-btn');
    const yearSelect = document.getElementById('Year');

    // Populate Year dropdown
    for (let y = 2026; y >= 1990; y--) {
        const option = document.createElement('option');
        option.value = y;
        option.textContent = y;
        yearSelect.appendChild(option);
    }

    // Dynamic slider styling (making the track green up to the thumb)
    function updateSliderBackground(slider) {
        const min = parseFloat(slider.min) || 0;
        const max = parseFloat(slider.max) || 100;
        const val = parseFloat(slider.value);
        const percentage = ((val - min) / (max - min)) * 100;
        
        // This sets a CSS variable or updates the background gradient directly
        slider.style.background = `linear-gradient(to right, #77a956 0%, #77a956 ${percentage}%, #2c3e2d ${percentage}%, #2c3e2d 100%)`;
    }

    // Sync sliders and number inputs
    function setupSliderSync(sliderId, numberId) {
        const slider = document.getElementById(sliderId);
        const numberInput = document.getElementById(numberId);

        // Initial update
        updateSliderBackground(slider);

        slider.addEventListener('input', (e) => {
            numberInput.value = e.target.value;
            updateSliderBackground(slider);
        });

        numberInput.addEventListener('input', (e) => {
            let val = parseFloat(e.target.value);
            const min = parseFloat(slider.min);
            const max = parseFloat(slider.max);
            
            if (val < min) val = min;
            if (val > max) val = max;
            
            slider.value = isNaN(val) ? min : val;
            updateSliderBackground(slider);
        });
    }

    setupSliderSync('rain_slider', 'average_rain_fall_mm_per_year');
    setupSliderSync('pest_slider', 'pesticides_tonnes');
    setupSliderSync('temp_slider', 'avg_temp');

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');

        const formData = new FormData(form);
        const requestData = {
            Area: formData.get('Area'),
            Item: formData.get('Item'),
            Year: parseInt(formData.get('Year')),
            average_rain_fall_mm_per_year: parseFloat(formData.get('average_rain_fall_mm_per_year')),
            pesticides_tonnes: parseFloat(formData.get('pesticides_tonnes')),
            avg_temp: parseFloat(formData.get('avg_temp'))
        };

        try {
            // Determine the base URL depending on if we opened the file locally or via the server
            const baseUrl = window.location.protocol === 'file:' ? 'http://127.0.0.1:8000' : '';
            
            const response = await fetch(`${baseUrl}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Failed to predict yield');
            }

            const data = await response.json();
            const yieldVal = data.predicted_yield;
            
            animateValue(yieldAmount, 0, yieldVal, 1500);

            formContainer.classList.add('hidden');
            resultContainer.classList.remove('hidden');

        } catch (error) {
            console.error('Error:', error);
            alert(`Error: ${error.message}\nMake sure your backend server is running!`);
        } finally {
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    });

    resetBtn.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        formContainer.classList.remove('hidden');
    });

    // Helper for number counter animation
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeOut = progress * (2 - progress);
            obj.innerHTML = (start + easeOut * (end - start)).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});
