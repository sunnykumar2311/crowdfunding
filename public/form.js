document.addEventListener('DOMContentLoaded', () => {
    const donationForm = document.getElementById('donationForm');
    const amountSelect = document.getElementById('amount');
    const customAmountInput = document.getElementById('customAmount');

    // Handle custom amount visibility
    amountSelect.addEventListener('change', (e) => {
        if (e.target.value === 'custom') {
            customAmountInput.classList.remove('hidden');
            customAmountInput.required = true;
        } else {
            customAmountInput.classList.add('hidden');
            customAmountInput.required = false;
            customAmountInput.value = '';
        }
    });

    // Form submission handler
    donationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Basic form validation
        const requiredFields = [
            'fullName',
            'gender',
            'dob',
            'email',
            'phone'
        ];

        const hasEmptyRequired = requiredFields.some(field => {
            const element = document.getElementById(field);
            if (!element.value) {
                element.classList.add('error');
                return true;
            }
            element.classList.remove('error');
            return false;
        });

        if (hasEmptyRequired) {
            showError('Please fill in all required fields');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailInput = document.getElementById('email');
        if (!emailRegex.test(emailInput.value)) {
            emailInput.classList.add('error');
            showError('Please enter a valid email address');
            return;
        }

        // Phone validation
        const phoneRegex = /^\+?[\d\s-]{10,}$/;
        const phoneInput = document.getElementById('phone');
        if (!phoneRegex.test(phoneInput.value)) {
            phoneInput.classList.add('error');
            showError('Please enter a valid phone number');
            return;
        }

        // Amount validation
        const finalAmount = amountSelect.value === 'custom' 
            ? customAmountInput.value 
            : amountSelect.value;

        if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
            showError('Please enter a valid donation amount');
            return;
        }

        // Prepare form data
        const formData = {
            fullName: document.getElementById('fullName').value,
            gender: document.querySelector('input[name="gender"]:checked').value,
            amount: parseFloat(finalAmount), // Convert to a number
            dob: document.getElementById('dob').value,
            email: emailInput.value,
            phone: phoneInput.value,
            password: document.getElementById('password').value,
            incomeSource: document.getElementById('incomeSource').value,
            reason: document.getElementById('reason').value,
            source: document.getElementById('source').value
        };

        // Log the form data before sending
        console.log('Form Data:', formData);

        try {
            // Submit form data
            const response = await fetch('/api/donations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' // Ensure this is set
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            // Log the response from the server
            console.log('Server Response:', result);

            if (response.ok) {
                showSuccess('Thank you for your donation!');
                donationForm.reset();
                customAmountInput.classList.add('hidden');
            } else {
                showError(result.error || 'Failed to submit donation');
            }
        } catch (error) {
            console.error('Submission error:', error);
            showError('Failed to submit donation. Please try again.');
        }
    });

    // Helper functions for displaying messages
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        removeExistingMessages();
        donationForm.insertBefore(errorDiv, donationForm.firstChild);
        
        setTimeout(() => errorDiv.remove(), 5000);
    }

    function showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        
        removeExistingMessages();
        donationForm.insertBefore(successDiv, donationForm.firstChild);
        
        setTimeout(() => successDiv.remove(), 5000);
    }

    function removeExistingMessages() {
        const existingMessages = donationForm.querySelectorAll('.error-message, .success-message');
        existingMessages.forEach(msg => msg.remove());
    }
});