(function () {
	'use strict';

	var header = document.getElementById('header');
	var menu = document.getElementById('menu');
	var toggle = document.getElementById('nav-toggle');
	var mobile = window.matchMedia('(max-width: 980px)');
	var dropdowns = document.querySelectorAll('#menu button.opener');
	var currentPage = window.location.pathname.split('/').pop() || 'index.html';

	if (menu) {
		menu.querySelectorAll('a[href]').forEach(function (link) {
			var destination = link.getAttribute('href').split('/').pop();
			if (destination === currentPage)
				link.setAttribute('aria-current', 'page');
		});
	}

	function setMenuOpen(open) {
		if (!header || !toggle)
			return;

		header.classList.toggle('nav-open', open);
		toggle.setAttribute('aria-expanded', String(open));
	}

	if (header && menu && toggle) {
		toggle.addEventListener('click', function () {
			setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
		});

		menu.addEventListener('click', function (event) {
			var link = event.target.closest('a');
			if (link && mobile.matches)
				setMenuOpen(false);
		});

		document.addEventListener('click', function (event) {
			if (mobile.matches && !header.contains(event.target))
				setMenuOpen(false);
		});

		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				setMenuOpen(false);
				dropdowns.forEach(function (button) {
					button.classList.remove('active');
					button.setAttribute('aria-expanded', 'false');
				});
			}
		});

		window.addEventListener('resize', function () {
			if (!mobile.matches)
				setMenuOpen(false);
		});
	}

	dropdowns.forEach(function (button) {
		button.addEventListener('click', function () {
			var open = button.getAttribute('aria-expanded') !== 'true';
			button.classList.toggle('active', open);
			button.setAttribute('aria-expanded', String(open));
		});
	});

	if (document.body)
		document.body.classList.remove('is-preload');
})();
