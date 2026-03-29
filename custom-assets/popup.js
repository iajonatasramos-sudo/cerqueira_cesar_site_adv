// popup.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inject HTML
    const popupHTML = `
    <div class="custom-popup-overlay" id="customContactPopup">
        <div class="custom-popup-content">
            <button class="custom-popup-close" id="customPopupClose">&times;</button>
            
            <!-- Formulário -->
            <div class="custom-popup-form-wrapper" id="customPopupFormWrapper">
                <div class="custom-popup-icon">
                    <img src="var/assets/img/media/original/8950cd78e48eeebf8417e522a0a186bd/WhatsApp-Logo-PNG-Sem-Fundo-Transparente.png" alt="WhatsApp" style="width: 48px; height: 48px; object-fit: contain;">
                </div>
                <h2 class="custom-popup-title">Fale com um Especialista</h2>
                <p class="custom-popup-subtitle">Preencha seus dados para entrarmos em contato via WhatsApp</p>
                
                <form class="custom-popup-form" id="customPopupForm">
                    <label for="cp_name">Nome</label>
                    <input type="text" id="cp_name" placeholder="Seu nome completo" required>
                    
                    <label for="cp_whatsapp">WhatsApp</label>
                    <input type="tel" id="cp_whatsapp" placeholder="(DDD) 99999-9999" required maxlength="15">
                    
                    <button type="submit" class="custom-popup-btn" id="customPopupSubmitBtn">
                        <span id="customPopupBtnText">SOLICITAR CONTATO</span>
                        <div class="custom-popup-spinner" id="customPopupSpinner"></div>
                    </button>
                </form>
            </div>

            <!-- Sucesso -->
            <div class="custom-popup-success" id="customPopupSuccessWrapper">
                <h2 class="custom-popup-success-title">Perfeito!</h2>
                <p class="custom-popup-success-text">
                    <strong id="cp_success_name">Você</strong>, em breve um especialista do nosso time entrará em contato através do seu WhatsApp.
                </p>
                <p class="custom-popup-success-hint">
                    Caso queira falar com um especialista agora mesmo, toque no botão abaixo
                </p>
                <button class="custom-popup-btn custom-popup-btn-green" id="customPopupGoToWhatsapp">
                    FALAR COM UM ESPECIALISTA
                </button>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', popupHTML);

    // 2. Elements
    const overlay = document.getElementById('customContactPopup');
    const closeBtn = document.getElementById('customPopupClose');
    const formWrapper = document.getElementById('customPopupFormWrapper');
    const successWrapper = document.getElementById('customPopupSuccessWrapper');
    const form = document.getElementById('customPopupForm');
    const inputName = document.getElementById('cp_name');
    const inputWhatsApp = document.getElementById('cp_whatsapp');
    const successName = document.getElementById('cp_success_name');
    const btnGoToWhatsapp = document.getElementById('customPopupGoToWhatsapp');
    const submitBtn = document.getElementById('customPopupSubmitBtn');
    const btnText = document.getElementById('customPopupBtnText');
    const spinner = document.getElementById('customPopupSpinner');

    let currentWaUrl = 'https://wa.me/5511973733366'; // URL padrão (se nada for clicado)

    // 3. Open/Close Logic
    const openModal = (waUrl) => {
        if (waUrl) {
            currentWaUrl = waUrl;
        }
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => {
            // Reset form
            form.reset();
            formWrapper.classList.remove('hidden');
            successWrapper.classList.remove('active');
        }, 300);
    };

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    // 4. Intercept WhatsApp links
    document.body.addEventListener('click', (e) => {
        // find closest <a>
        const link = e.target.closest('a');
        if (link && link.href) {
            if (link.href.includes('wa.me') || link.href.includes('api.whatsapp.com') || link.href.includes('whatsapp://')) {
                e.preventDefault();
                openModal(link.href);
            }
        }
    });

    // 5. Phone Mask
    inputWhatsApp.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 11) {
            val = val.slice(0, 11);
        }
        
        let formatted = val;
        if (val.length > 2) {
            formatted = `(${val.slice(0,2)}) ${val.slice(2)}`;
        }
        if (val.length > 7) {
            formatted = `(${val.slice(0,2)}) ${val.slice(2,7)}-${val.slice(7)}`;
        }
        e.target.value = formatted;
    });

    // 6. Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = inputName.value.trim();
        const whatsappRaw = inputWhatsApp.value.trim();
        
        if (!name || whatsappRaw.length < 14) {
            alert("Por favor, preencha corretamente seu nome e WhatsApp.");
            return;
        }

        // Show loading state
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        spinner.style.display = 'block';

        const payload = {
            name: name,
            whatsapp: whatsappRaw,
            intent: "CONTATO_WHATSAPP",
            fonte: "Solicitação contato - WhatsApp-Cerqueira",
            submittedAt: new Date().toISOString()
        };

        try {
            await fetch('https://n8n.thehubdoc.com/webhook/lead_site_cerqueira_cesar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            console.error("Erro ao enviar lead:", error);
            // Ignorar erro e prosseguir para não interropmer fluxo do usuário em caso de bloqueio de CORS etc
        }

        // Success State
        submitBtn.disabled = false;
        btnText.style.display = 'block';
        spinner.style.display = 'none';

        // Pega o primeiro nome para ficar mais pessoal
        const firstName = name.split(' ')[0];
        successName.innerHTML = `<strong>${firstName}</strong>`;
        
        formWrapper.classList.add('hidden');
        successWrapper.classList.add('active');
    });

    // 7. Success Action
    btnGoToWhatsapp.addEventListener('click', () => {
        window.open(currentWaUrl, '_blank');
        closeModal();
    });
});
