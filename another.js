// App state
let appState = {
    operator: null,
    packageType: null,
    bundle: null,
    paymentMethod: null,
    senderNumber: null,
    receiverNumber: null,
    transactionHistory: []
};

// Bundle database based on package type
const bundleOptions = {
    'unlimited data': [
        { name: 'Unlimited 24hr', price: '$0.50', details: 'Unlimited Data for 24 hours' },
        { name: 'Weekly Unlimited', price: '$3.00', details: '7 Days Unlimited Data' },
        { name: 'Monthly Unlimited', price: '$10.00', details: '30 Days Unlimited Data' }
    ],
    'unlimited data and voice': [
        { name: 'Unlimited Data + Voice 24hr', price: '$1.00', details: '2.5GB + 100mins + 50sms' },
        { name: 'Weekly Combo', price: '$5.00', details: 'Unlimited Data + 500 mins' },
        { name: 'Monthly Max', price: '$15.00', details: 'Unlimited Everything' }
    ],
    'Gb': [
        { name: '1GB Data', price: '$0.50', details: '1GB valid 7 days' },
        { name: '2.5GB + 100mins + 50sms', price: '$1.00', details: '2.5GB Data + 100 Call mins + 50 SMS' },
        { name: '5GB Data', price: '$2.00', details: '5GB valid 30 days' },
        { name: '10GB Data', price: '$3.50', details: '10GB valid 30 days' }
    ],
    'voice': [
        { name: '100 Mins', price: '$0.50', details: '100 minutes any network' },
        { name: '300 Mins', price: '$1.20', details: '300 minutes + 50 SMS' },
        { name: '500 Mins', price: '$2.00', details: '500 minutes any network' }
    ],
    'unlimited voice': [
        { name: 'Unlimited Call 24hr', price: '$0.25', details: 'Unlimited Voice 24 hours' },
        { name: 'Weekly Unlimited Voice', price: '$1.50', details: '7 Days Unlimited Calls' },
        { name: 'Monthly Unlimited Voice', price: '$5.00', details: '30 Days Unlimited Calls' }
    ]
};

// Load history from localStorage
function loadHistory() {
    const saved = localStorage.getItem('rechargeHistory');
    if (saved) {
        appState.transactionHistory = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

// Save transaction to history
function saveToHistory(transaction) {
    appState.transactionHistory.unshift(transaction);
    if (appState.transactionHistory.length > 10) appState.transactionHistory.pop();
    localStorage.setItem('rechargeHistory', JSON.stringify(appState.transactionHistory));
    updateHistoryDisplay();
}

// Update history UI
function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    if (appState.transactionHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-history">No transactions yet</div>';
        return;
    }
    
    historyList.innerHTML = appState.transactionHistory.map(t => `
        <div class="history-item">
            <strong>${t.operator}</strong> - ${t.bundleName}<br>
            ${t.paymentMethod} | ${t.amount}<br>
            To: ${t.receiver}<br>
            <small>${new Date(t.timestamp).toLocaleString()}</small>
        </div>
    `).join('');
}

// Navigation functions
function showStep(stepNumber) {
    const steps = ['step1Card', 'step2Card', 'step3Card', 'step4Card', 'step5Card', 'step6Card', 'step7Card'];
    steps.forEach(step => {
        document.getElementById(step).classList.add('hidden');
    });
    document.getElementById(steps[stepNumber - 1]).classList.remove('hidden');
}

// Reset selections for new transaction
function resetToHome() {
    appState.operator = null;
    appState.packageType = null;
    appState.bundle = null;
    appState.paymentMethod = null;
    appState.senderNumber = null;
    appState.receiverNumber = null;
    
    // Clear UI selections
    document.querySelectorAll('.operator-btn, .package-btn, .payment-btn, .bundle-item').forEach(el => {
        el.classList.remove('selected');
    });
    
    document.getElementById('senderNumber').value = '';
    document.getElementById('receiverNumber').value = '';
    document.getElementById('pinInput').value = '';
    document.getElementById('pinError').innerHTML = '';
    
    showStep(1);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    
    // Step 1: Operator selection
    document.querySelectorAll('.operator-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.operator-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            appState.operator = btn.getAttribute('data-operator');
            document.getElementById('selectedOperatorShow').innerHTML = `Operator: ${appState.operator}`;
            showStep(2);
        });
    });
    
    // Step 2: Package selection
    document.querySelectorAll('.package-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.package-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            appState.packageType = btn.getAttribute('data-package');
            
            // Generate bundles for step3
            const bundles = bundleOptions[appState.packageType] || bundleOptions['Gb'];
            const bundleContainer = document.getElementById('bundleList');
            bundleContainer.innerHTML = '';
            bundles.forEach((bundle, idx) => {
                const bundleDiv = document.createElement('div');
                bundleDiv.className = 'bundle-item';
                bundleDiv.innerHTML = `
                    <div class="bundle-name">${bundle.name}<br><small>${bundle.details}</small></div>
                    <div class="bundle-price">${bundle.price}</div>
                `;
                bundleDiv.addEventListener('click', () => {
                    document.querySelectorAll('.bundle-item').forEach(b => b.classList.remove('selected'));
                    bundleDiv.classList.add('selected');
                    appState.bundle = bundle;
                });
                bundleContainer.appendChild(bundleDiv);
            });
            
            document.getElementById('bundleContext').innerHTML = `Package: ${appState.packageType}`;
            showStep(3);
        });
    });
    
    // Step 3: Already handled bundle selection, next button? Actually step3 uses bundle selection then auto-next? We'll add a next button in step3? Better: after bundle select, go to step4. Add auto proceed after bundle click.
    // Add a hidden next? But we'll add next button inside bundle area: add a proceed button
    const bundleList = document.getElementById('bundleList');
    const proceedToPayment = () => {
        if (appState.bundle) {
            showStep(4);
        } else {
            alert('Please select a bundle first');
        }
    };
    
    // Add a proceed button dynamically
    const addProceedBtn = () => {
        if (!document.getElementById('proceedToPayBtn')) {
            const btn = document.createElement('button');
            btn.id = 'proceedToPayBtn';
            btn.className = 'primary-btn';
            btn.textContent = 'Proceed to Payment →';
            btn.style.marginTop = '15px';
            btn.onclick = proceedToPayment;
            document.getElementById('bundleList').parentNode.appendChild(btn);
        }
    };
    addProceedBtn();
    
    // Step 4: Payment method
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.payment-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            appState.paymentMethod = btn.getAttribute('data-payment');
            showStep(5);
        });
    });
    
    // Step 5: Phone numbers -> next to PIN
    document.getElementById('nextToPinBtn').addEventListener('click', () => {
        const sender = document.getElementById('senderNumber').value.trim();
        const receiver = document.getElementById('receiverNumber').value.trim();
        
        if (!sender || !receiver) {
            alert('Please enter both sender and receiver numbers');
            return;
        }
        
        if (sender.length < 6 || receiver.length < 6) {
            alert('Please enter valid phone numbers (minimum 6 digits)');
            return;
        }
        
        appState.senderNumber = sender;
        appState.receiverNumber = receiver;
        
        document.getElementById('pinPaymentMethodLabel').innerHTML = `Payment method: ${appState.paymentMethod.toUpperCase()} • Enter 4-digit PIN`;
        showStep(6);
    });
    
    // Step 6: PIN verification
    document.getElementById('confirmPinBtn').addEventListener('click', () => {
        const pin = document.getElementById('pinInput').value;
        if (!pin || pin.length !== 4 || !/^\d+$/.test(pin)) {
            document.getElementById('pinError').innerHTML = '❌ Please enter a valid 4-digit PIN';
            return;
        }
        
        // Simulate PIN verification (any 4-digit works, but for demo we accept 1234 or any)
        if (pin === '1234' || pin.length === 4) {
            // Success!
            const transaction = {
                operator: appState.operator,
                packageType: appState.packageType,
                bundleName: appState.bundle.name,
                amount: appState.bundle.price,
                paymentMethod: appState.paymentMethod,
                sender: appState.senderNumber,
                receiver: appState.receiverNumber,
                timestamp: Date.now()
            };
            
            saveToHistory(transaction);
            
            // Display success details
            const successDiv = document.getElementById('successDetails');
            successDiv.innerHTML = `
                <p>✅ <strong>${appState.operator}</strong> - ${appState.bundle.name}</p>
                <p>💰 Amount: ${appState.bundle.price}</p>
                <p>💳 Paid via: ${appState.paymentMethod.toUpperCase()}</p>
                <p>📱 From: ${appState.senderNumber}</p>
                <p>📶 To: ${appState.receiverNumber}</p>
                <p>🕐 ${new Date().toLocaleString()}</p>
                <p style="color:#28a745; margin-top:10px;">🎉 Data bundle activated successfully!</p>
            `;
            showStep(7);
        } else {
            document.getElementById('pinError').innerHTML = '❌ Incorrect PIN. Please try again. (Demo: use 1234)';
        }
    });
    
    // Back buttons
    document.getElementById('backToStep1').addEventListener('click', () => showStep(1));
    document.getElementById('backToStep2').addEventListener('click', () => showStep(2));
    document.getElementById('backToStep3').addEventListener('click', () => showStep(3));
    document.getElementById('backToStep4').addEventListener('click', () => showStep(4));
    document.getElementById('backToStep5').addEventListener('click', () => showStep(5));
    
    // Home and new transaction
    document.getElementById('homeBtn').addEventListener('click', () => {
        resetToHome();
    });
    document.getElementById('newTransactionBtn').addEventListener('click', () => {
        resetToHome();
    });
    
    // Call centre button
    document.getElementById('callCentreBtn').addEventListener('click', () => {
        alert('📞 Call Centre: 772072907\nCustomer support available 24/7');
    });
    
    // Initial state
    showStep(1);
});