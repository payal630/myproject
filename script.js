/* ==========================================================================
   PulseLife - Blood Donation Website Interactivity & Validation Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initScrollReveal();
    initStatsCounter();
    initBloodSearch();
    initCampsFilter();
    initEligibilityChecker();
    initDonorRegistration();
    initContactForm();
    initModals();
});

/* ==========================================================================
   1. Navbar & Mobile Menu Functions
   ========================================================================== */
function initNavbar() {
    const header = document.querySelector('header');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky header on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = hamburger.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-xmark');
            } else {
                icon.classList.replace('fa-xmark', 'fa-bars');
            }
        });
    }

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) navMenu.classList.remove('active');
            if (hamburger) {
                const icon = hamburger.querySelector('i');
                icon.classList.replace('fa-xmark', 'fa-bars');
            }
        });
    });
}

/* ==========================================================================
   2. Scroll Reveal Animations (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); // Trigger once
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        reveals.forEach(el => revealObserver.observe(el));
    } else {
        // Fallback for older browsers
        reveals.forEach(el => el.classList.add('active'));
    }
}

/* ==========================================================================
   3. Animated Numbers / Stats Counter
   ========================================================================== */
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (statNumbers.length === 0) return;

    const countUp = (element) => {
        const target = +element.getAttribute('data-target');
        const count = +element.innerText.replace(/[+,]/g, '');
        // Dynamic speed based on target size
        const speed = target > 1000 ? 100 : 30; 
        const inc = Math.ceil(target / speed);

        if (count < target) {
            const nextValue = count + inc;
            element.innerText = (nextValue >= target ? target : nextValue).toLocaleString() + (element.innerText.includes('+') ? '+' : '');
            setTimeout(() => countUp(element), 20);
        } else {
            element.innerText = target.toLocaleString() + (element.innerText.includes('+') ? '+' : '');
        }
    };

    if ('IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const numbers = entry.target.querySelectorAll('.stat-number');
                    numbers.forEach(num => countUp(num));
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        const statsSection = document.querySelector('.stats');
        if (statsSection) statsObserver.observe(statsSection);
    } else {
        statNumbers.forEach(num => countUp(num));
    }
}

/* ==========================================================================
   4. Blood Group Search / Highlights
   ========================================================================== */
function initBloodSearch() {
    const searchInput = document.getElementById('bloodSearch');
    const searchBtn = document.getElementById('bloodSearchBtn');
    const cards = document.querySelectorAll('.blood-card');

    if (!searchInput) return;

    const handleSearch = () => {
        const query = searchInput.value.trim().toUpperCase();
        
        if (query === '') {
            cards.forEach(card => {
                card.classList.remove('highlight', 'muted');
            });
            return;
        }

        cards.forEach(card => {
            const bloodType = card.getAttribute('data-blood').toUpperCase();
            if (bloodType.includes(query) || query.includes(bloodType)) {
                card.classList.add('highlight');
                card.classList.remove('muted');
            } else {
                card.classList.remove('highlight');
                card.classList.add('muted');
            }
        });
    };

    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleSearch();
        if (searchInput.value === '') handleSearch();
    });
    searchInput.addEventListener('input', () => {
        if (searchInput.value === '') handleSearch();
    });
}

/* ==========================================================================
   5. Camps Page Filters
   ========================================================================== */
function initCampsFilter() {
    const campLocation = document.getElementById('campLocation');
    const campBloodGroup = document.getElementById('campBloodGroup');
    const campCards = document.querySelectorAll('.camp-card');

    if (!campLocation && !campBloodGroup) return;

    const filterCamps = () => {
        const locationVal = campLocation ? campLocation.value.toLowerCase() : '';
        const bloodVal = campBloodGroup ? campBloodGroup.value.toLowerCase() : '';

        let matchCount = 0;
        const noResults = document.getElementById('noCampsResult');

        campCards.forEach(card => {
            const loc = card.getAttribute('data-location').toLowerCase();
            const blood = card.getAttribute('data-blood-needed').toLowerCase();

            const locationMatch = locationVal === '' || loc.includes(locationVal);
            const bloodMatch = bloodVal === '' || blood.includes(bloodVal) || blood === 'all';

            if (locationMatch && bloodMatch) {
                card.style.display = 'block';
                card.style.animation = 'fadeIn 0.5s ease';
                matchCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (noResults) {
            noResults.style.display = matchCount === 0 ? 'block' : 'none';
        }
    };

    if (campLocation) campLocation.addEventListener('change', filterCamps);
    if (campBloodGroup) campBloodGroup.addEventListener('change', filterCamps);
}

/* ==========================================================================
   6. Eligibility Checker Widget (About Page)
   ========================================================================== */
function initEligibilityChecker() {
    const checkBtn = document.getElementById('checkEligibilityBtn');
    const resultDiv = document.getElementById('eligibilityResult');

    if (!checkBtn || !resultDiv) return;

    checkBtn.addEventListener('click', () => {
        const checks = document.querySelectorAll('.eligibility-checklist input[type="checkbox"]');
        let allChecked = true;

        checks.forEach(chk => {
            if (!chk.checked) allChecked = false;
        });

        resultDiv.className = 'eligibility-result'; // Reset classes
        
        if (allChecked) {
            resultDiv.classList.add('eligible');
            resultDiv.innerHTML = '<i class="fa-solid fa-circle-check"></i> Great news! You meet the basic criteria. Please proceed to schedule or fill out our donor form.';
        } else {
            resultDiv.classList.add('not-eligible');
            resultDiv.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> You do not meet some basic requirements. Feel free to contact our medical representatives for more details.';
        }
    });
}

/* ==========================================================================
   7. Donor Registration Validation & Success Card
   ========================================================================== */
function initDonorRegistration() {
    const form = document.getElementById('donorRegForm');
    if (!form) return;

    const fields = {
        fullName: document.getElementById('fullName'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        dob: document.getElementById('dob'),
        weight: document.getElementById('weight'),
        bloodGroup: document.getElementById('bloodGroup'),
        lastDonated: document.getElementById('lastDonated'),
        agreement: document.getElementById('agreement')
    };

    // Pre-fill blood group if passed in URL query
    const urlParams = new URLSearchParams(window.location.search);
    const prefillGroup = urlParams.get('blood');
    if (prefillGroup && fields.bloodGroup) {
        fields.bloodGroup.value = prefillGroup;
    }
    const prefillCamp = urlParams.get('camp');
    if (prefillCamp && document.getElementById('preferredCamp')) {
        document.getElementById('preferredCamp').value = prefillCamp;
    }

    // Interactive helper: show valid/invalid on blur/input
    Object.keys(fields).forEach(key => {
        const el = fields[key];
        if (!el) return;
        el.addEventListener('blur', () => validateField(el, key));
        el.addEventListener('input', () => {
            if (el.classList.contains('is-invalid') || el.classList.contains('is-valid')) {
                validateField(el, key);
            }
        });
    });

    // Form submission validation
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isFormValid = true;
        Object.keys(fields).forEach(key => {
            const isValid = validateField(fields[key], key);
            if (!isValid) isFormValid = false;
        });

        if (isFormValid) {
            // Success logic
            showSuccessModal(fields);
            form.reset();
            // Reset validation states
            Object.keys(fields).forEach(key => {
                if(fields[key]) fields[key].classList.remove('is-valid', 'is-invalid');
            });
        } else {
            // Scroll to first invalid field
            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstInvalid.focus();
            }
        }
    });

    function validateField(element, name) {
        if (!element) return true;

        let isValid = true;
        let errorMessage = '';

        // Reset
        element.classList.remove('is-valid', 'is-invalid');
        const feedback = element.nextElementSibling;
        const defaultFeedback = feedback && feedback.classList.contains('invalid-feedback') ? feedback : null;

        // Custom validation check rules
        const val = element.value.trim();

        switch (name) {
            case 'fullName':
                if (val.length < 3) {
                    isValid = false;
                    errorMessage = 'Full name must be at least 3 characters.';
                }
                break;
                
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(val)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address.';
                }
                break;
                
            case 'phone':
                const phoneRegex = /^[0-9]{10}$/;
                if (!phoneRegex.test(val)) {
                    isValid = false;
                    errorMessage = 'Phone number must be exactly 10 digits.';
                }
                break;
                
            case 'dob':
                if (!val) {
                    isValid = false;
                    errorMessage = 'Date of birth is required.';
                } else {
                    const dobDate = new Date(val);
                    const today = new Date();
                    let age = today.getFullYear() - dobDate.getFullYear();
                    const m = today.getMonth() - dobDate.getMonth();
                    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) {
                        age--;
                    }
                    if (age < 18) {
                        isValid = false;
                        errorMessage = 'You must be at least 18 years old to register.';
                    } else if (age > 65) {
                        isValid = false;
                        errorMessage = 'Maximum age limit for donor registration is 65 years.';
                    }
                }
                break;
                
            case 'weight':
                const weightVal = parseFloat(val);
                if (isNaN(weightVal) || weightVal < 50) {
                    isValid = false;
                    errorMessage = 'You must weigh at least 50 kg to donate blood.';
                }
                break;
                
            case 'bloodGroup':
                if (!val) {
                    isValid = false;
                    errorMessage = 'Please select your blood group.';
                }
                break;
                
            case 'lastDonated':
                if (val) {
                    const donationDate = new Date(val);
                    const today = new Date();
                    const diffTime = Math.abs(today - donationDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    
                    if (donationDate > today) {
                        isValid = false;
                        errorMessage = 'Last donation date cannot be in the future.';
                    } else if (diffDays < 90) {
                        isValid = false;
                        errorMessage = `You must wait 90 days between donations. It has been ${diffDays} days.`;
                    }
                }
                break;

            case 'agreement':
                if (!element.checked) {
                    isValid = false;
                    errorMessage = 'You must agree to the eligibility statements.';
                }
                break;
        }

        if (isValid) {
            element.classList.add('is-valid');
            if (defaultFeedback) defaultFeedback.style.display = 'none';
        } else {
            element.classList.add('is-invalid');
            if (defaultFeedback) {
                defaultFeedback.innerText = errorMessage;
                defaultFeedback.style.display = 'block';
            }
        }

        return isValid;
    }
}

/* ==========================================================================
   8. Contact Form Validation
   ========================================================================== */
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('contactName');
        const email = document.getElementById('contactEmail');
        const subject = document.getElementById('contactSubject');
        const message = document.getElementById('contactMessage');
        
        let isValid = true;
        
        [name, email, subject, message].forEach(el => {
            el.classList.remove('is-valid', 'is-invalid');
            if (!el.value.trim()) {
                el.classList.add('is-invalid');
                isValid = false;
            } else {
                el.classList.add('is-valid');
            }
        });

        if (isValid) {
            // Show alert or clean layout response
            alert('Thank you for contacting PulseLife! We will get back to you shortly.');
            contactForm.reset();
            [name, email, subject, message].forEach(el => {
                el.classList.remove('is-valid', 'is-valid');
            });
        }
    });
}

/* ==========================================================================
   9. Modals System & Virtual Donor Card Rendering
   ========================================================================== */
function initModals() {
    const closeButtons = document.querySelectorAll('.close-modal');
    const modals = document.querySelectorAll('.modal');

    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(m => m.classList.remove('active'));
        });
    });

    window.addEventListener('click', (e) => {
        modals.forEach(m => {
            if (e.target === m) {
                m.classList.remove('active');
            }
        });
    });
}

function showSuccessModal(fields) {
    const modal = document.getElementById('successModal');
    if (!modal) return;

    // Generate dynamic card values
    const donorId = 'PL-' + Math.floor(100000 + Math.random() * 900000);
    const dateRegistered = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    // Populate donor card
    document.getElementById('cardId').innerText = donorId;
    document.getElementById('cardName').innerText = fields.fullName.value;
    document.getElementById('cardBloodType').innerText = fields.bloodGroup.value;
    document.getElementById('cardPhone').innerText = fields.phone.value;
    document.getElementById('cardDate').innerText = dateRegistered;

    // Show modal
    modal.classList.add('active');
}
