/* =========================================
   GALERÍAS POR SERVICIO
   Relaciona cada servicio con las imágenes
   que se mostrarán dentro del modal
========================================= */
const galerias = {
	afinacion: [
		"img/afinacion1.jpg"
	],
	suspension: [
		"img/suspension.jpg"
	],
	clutchyfrenos: [
		"img/clutchyfrenos.jpg"
	],
	albal: [
		"img/balanceo.jpg"
	],
	llantas: [
		"img/llantas.jpg"
	],
	electrico: [
		"img/electrico.jpg"
	],
	escaner: [
		"img/escaner.jpg"
	],
	motor: [
		"img/motor.jpg"
	]
};

/* =========================================
   NOMBRES AMIGABLES DE GALERÍA
   Se usan para el título del modal y el alt
   de las imágenes cargadas dinámicamente
========================================= */
const nombresGaleria = {
	afinacion: "Afinación de Motor",
	suspension: "Suspensiones",
	clutchyfrenos: "Clutch y Frenos",
	albal: "Alineación y Balanceo",
	llantas: "Venta y Montaje de Llantas",
	electrico: "Servicio Eléctrico",
	escaner: "Diagnóstico con Scanner",
	motor: "Motores"
};

/* =========================================
   CONTROL DE PRECARGA
   Evita cargar la misma galería más de una vez
========================================= */
const galeriasPrecargadas = new Set();

/* =========================================
   EJECUTAR CUANDO EL DOM ESTÉ LISTO
========================================= */
document.addEventListener("DOMContentLoaded", () => {
	/* =========================================
	   HELPERS
	========================================= */
	const $ = (selector, scope = document) => scope.querySelector(selector);
	const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

	/* =========================================
	   ELEMENTOS PRINCIPALES DEL DOM
	========================================= */
	const header = $("header");
	const nav = $("#nav");
	const toggle = $("#menu-toggle");
	const navLinks = $$(".nav a");
	const sections = $$("section[id]");
	const serviceCards = $$(".card-servicio");
	const revealCards = $$(".reveal-card");

	const modal = $("#modalGaleria");
	const modalTitle = $("#tituloGaleria");
	const modalContent = $("#galeriaContenido");
	const closeModalBtn = $(".cerrar");

	const conversionLinks = $$(
		'a[href^="https://wa.me/"], a[href^="tel:"], a[href*="google.com/maps/dir"]'
	);

	/* =========================================
	   ESTADO INTERNO
	   lastFocusedCard guarda la última card
	   que abrió el modal para devolverle foco
	   al cerrarlo
	========================================= */
	let lastFocusedCard = null;

	/* =========================================
	   TRACKING DE CLICS DE CONVERSIÓN
	   Solo se ejecuta si gtag existe
	========================================= */
	const trackClick = (type, label) => {
		if (typeof window.gtag === "function") {
			window.gtag("event", type, {
				event_category: "conversion",
				event_label: label
			});
		}
	};

	/* =========================================
	   PRECARGA DE IMÁGENES DE GALERÍA
	   Se activa cuando el usuario muestra
	   intención de abrir una card
	========================================= */
	const preloadGallery = (tipo) => {
		if (!tipo || !galerias[tipo] || galeriasPrecargadas.has(tipo)) return;

		galerias[tipo].forEach((src) => {
			const img = new Image();
			img.src = src;
		});

		galeriasPrecargadas.add(tipo);
	};

	/* =========================================
	   HEADER HEIGHT
	   Se usa para compensar scroll interno
	   por el header fijo
	========================================= */
	const getHeaderHeight = () => {
		return header ? header.offsetHeight : 0;
	};

	/* =========================================
	   MENÚ RESPONSIVE
	========================================= */
	const closeMenu = () => {
		if (!nav || !toggle) return;

		nav.classList.remove("active");
		toggle.setAttribute("aria-expanded", "false");
		toggle.setAttribute("aria-label", "Abrir menú");
		document.body.style.overflow = "";
	};

	const openMenu = () => {
		if (!nav || !toggle) return;

		nav.classList.add("active");
		toggle.setAttribute("aria-expanded", "true");
		toggle.setAttribute("aria-label", "Cerrar menú");
		document.body.style.overflow = "";
	};

	const toggleMenu = () => {
		if (!nav) return;
		nav.classList.contains("active") ? closeMenu() : openMenu();
	};

	/* =========================================
	   SCROLL SUAVE A SECCIONES INTERNAS
	   Ajusta la posición para que el header fijo
	   no tape el inicio de la sección
	========================================= */
	const scrollToSection = (target) => {
		if (!target) return;

		const offset = getHeaderHeight() + 14;
		const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;

		window.scrollTo({
			top: targetPosition,
			behavior: "smooth"
		});
	};

	$$('a[href^="#"]').forEach((link) => {
		link.addEventListener("click", (e) => {
			const href = link.getAttribute("href");

			if (!href || href === "#") return;

			const target = $(href);
			if (!target) return;

			e.preventDefault();
			scrollToSection(target);
			closeMenu();
		});
	});

	/* =========================================
	   ENLACE ACTIVO DEL MENÚ
	   Marca el link correspondiente a la sección
	   visible en pantalla
	========================================= */
	const updateActiveNav = () => {
		if (!navLinks.length || !sections.length) return;

		const scrollPosition = window.scrollY + getHeaderHeight() + 120;
		let currentSectionId = "";

		sections.forEach((section) => {
			const sectionTop = section.offsetTop;
			const sectionHeight = section.offsetHeight;

			if (
				scrollPosition >= sectionTop &&
				scrollPosition < sectionTop + sectionHeight
			) {
				currentSectionId = section.id;
			}
		});

		/* Si está al final del documento, forzamos contacto */
		if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 10) {
			currentSectionId = "contacto";
		}

		navLinks.forEach((link) => {
			const isActive = link.getAttribute("href") === `#${currentSectionId}`;
			link.classList.toggle("active", isActive);
		});
	};

	window.addEventListener("scroll", updateActiveNav);
	window.addEventListener("resize", updateActiveNav);

	/* =========================================
	   MODAL DE GALERÍA
	   Abre imágenes del servicio seleccionado
	========================================= */
	const openModal = (tipo, triggerCard = null) => {
		if (!modal || !modalContent || !galerias[tipo]) return;

		const nombre = nombresGaleria[tipo] || "Galería del servicio";
		lastFocusedCard = triggerCard || null;

		if (modalTitle) {
			modalTitle.textContent = nombre;
		}

		modalContent.innerHTML = galerias[tipo]
			.map((img, index) => {
				const loading = index === 0 ? "eager" : "lazy";
				return `<img src="${img}" alt="${nombre} ${index + 1}" loading="${loading}">`;
			})
			.join("");

		modal.style.display = "flex";
		modal.setAttribute("aria-hidden", "false");
		document.body.style.overflow = "hidden";

		if (closeModalBtn) {
			closeModalBtn.focus();
		}
	};

	const closeModal = () => {
		if (!modal || !modalContent) return;

		modal.style.display = "none";
		modal.setAttribute("aria-hidden", "true");
		modalContent.innerHTML = "";
		document.body.style.overflow = "";

		if (modalTitle) {
			modalTitle.textContent = "Galería del servicio";
		}

		if (lastFocusedCard) {
			lastFocusedCard.focus();
			lastFocusedCard = null;
		}
	};

	/* =========================================
	   ABRIR GALERÍA DESDE LAS CARDS DE SERVICIO
	   Compatible con mouse y teclado
	========================================= */
	serviceCards.forEach((card) => {
		const tipo = card.dataset.galeria;

		card.addEventListener("mouseenter", () => {
			preloadGallery(tipo);
		}, { once: true });

		card.addEventListener("focus", () => {
			preloadGallery(tipo);
		}, { once: true });

		card.addEventListener("click", () => {
			openModal(tipo, card);
		});

		card.addEventListener("keydown", (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				openModal(tipo, card);
			}
		});
	});

	/* =========================================
	   CIERRE DE MODAL
	========================================= */
	if (closeModalBtn) {
		closeModalBtn.addEventListener("click", closeModal);
	}

	window.addEventListener("click", (e) => {
		if (modal && e.target === modal) {
			closeModal();
		}

		if (nav && toggle && !nav.contains(e.target) && !toggle.contains(e.target)) {
			closeMenu();
		}
	});

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			closeModal();
			closeMenu();
		}
	});

	/* =========================================
	   TOGGLE DEL MENÚ MÓVIL
	========================================= */
	if (toggle) {
		toggle.addEventListener("click", toggleMenu);
	}

	/* =========================================
	   TRACKING DE ENLACES DE CONVERSIÓN
	   WhatsApp, llamada y cómo llegar
	========================================= */
	conversionLinks.forEach((link) => {
		link.addEventListener("click", () => {
			const href = link.getAttribute("href") || "";

			if (href.startsWith("https://wa.me/")) {
				trackClick("click_whatsapp", "whatsapp");
			}

			if (href.startsWith("tel:")) {
				trackClick("click_llamada", "telefono");
			}

			if (href.includes("google.com/maps/dir")) {
				trackClick("click_como_llegar", "maps");
			}
		});
	});

	/* =========================================
	   ANIMACIÓN DE APARICIÓN AL HACER SCROLL
	   Activa reveal-card cuando entra al viewport
	========================================= */
	if (revealCards.length) {
		const observer = new IntersectionObserver((entries, obs) => {
			entries.forEach((entry, index) => {
				if (!entry.isIntersecting) return;

				setTimeout(() => {
					entry.target.classList.add("active");
				}, index * 90);

				obs.unobserve(entry.target);
			});
		}, {
			threshold: 0.18
		});

		revealCards.forEach((card) => observer.observe(card));
	}

	/* =========================================
	   ESTADO INICIAL
	========================================= */
	updateActiveNav();
});