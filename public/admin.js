// Load donations on page load
document.addEventListener('DOMContentLoaded', loadDonations);

async function loadDonations() {
    try {
        const response = await fetch('/api/donations');
        const donations = await response.json();
        displayDonations(donations);
    } catch (error) {
        showError('Failed to load donations');
    }
}

function displayDonations(donations) {
    const tbody = document.getElementById('donationsBody');
    tbody.innerHTML = '';

    donations.forEach(donation => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${donation.id}</td>
            <td>${donation.fullName}</td>
            <td>$${parseFloat(donation.amount).toFixed(2)}</td>
            <td>${donation.email}</td>
            <td>${donation.phone}</td>
            <td>
                <button onclick="editDonation(${donation.id})">Edit</button>
                <button onclick="deleteDonation(${donation.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function searchDonations() {
    const query = document.getElementById('searchInput').value;
    try {
        const response = await fetch(`/api/donations/search?query=${encodeURIComponent(query)}`);
        const donations = await response.json();
        displayDonations(donations);
    } catch (error) {
        showError('Search failed');
    }
}

async function editDonation(id) {
    try {
        const response = await fetch(`/api/donations/${id}`);
        const donation = await response.json();
        
        document.getElementById('editId').value = donation.id;
        document.getElementById('editName').value = donation.fullName;
        document.getElementById('editAmount').value = donation.amount;
        document.getElementById('editEmail').value = donation.email;
        document.getElementById('editPhone').value = donation.phone;
        
        document.getElementById('editModal').classList.remove('hidden');
    } catch (error) {
        showError('Failed to load donation details');
    }
}

document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const updateData = {
        fullName: document.getElementById('editName').value,
        amount: document.getElementById('editAmount').value,
        email: document.getElementById('editEmail').value,
        phone: document.getElementById('editPhone').value
    };

    try {
        const response = await fetch(`/api/donations/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        if (response.ok) {
            closeModal();
            loadDonations();
            showSuccess('Donation updated successfully');
        } else {
            throw new Error('Update failed');
        }
    } catch (error) {
        showError('Failed to update donation');
    }
});

async function deleteDonation(id) {
    if (!confirm('Are you sure you want to delete this donation?')) {
        return;
    }

    try {
        const response = await fetch(`/api/donations/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadDonations();
            showSuccess('Donation deleted successfully');
        } else {
            throw new Error('Delete failed');
        }
    } catch (error) {
        showError('Failed to delete donation');
    }
}

function closeModal() {
    document.getElementById('editModal').classList.add('hidden');
}

function showError(message) {
    alert(message); // Replace with better error handling UI
}

function showSuccess(message) {
    alert(message); // Replace with better success handling UI
}