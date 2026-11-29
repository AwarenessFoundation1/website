(function() {
	var video = document.getElementById('foundation-voiceover-video');
	var status = document.getElementById('foundation-voiceover-status');

	if (!video || !status)
		return;

	var source = video.getAttribute('data-src');
	var poster = video.getAttribute('data-poster');
	var sourceLoaded = false;
	var inViewport = false;
	var autoplayBlocked = false;
	var mutedFallback = false;

	function loadVideo() {
		if (sourceLoaded)
			return;

		if (poster)
			video.poster = poster;

		video.src = source;
		video.load();
		sourceLoaded = true;
	}

	function reportPlaybackFailure(error, userInitiated) {
		if (error && error.name === 'AbortError') {
			if (!inViewport)
				return;

			if (!userInitiated) {
				playMutedFallback();
				return;
			}
		}

		if (video.paused && !inViewport)
			return;

		autoplayBlocked = !userInitiated;
		status.textContent = userInitiated
			? 'Playback could not start. Check your connection and tap the video to try again.'
			: 'Your browser blocked autoplay with sound. The video will play silently; tap the video once to enable voiceover.';
		if (window.console && window.console.warn)
			console.warn('Awareness Foundation video playback failed.', error);
	}

	function playMutedFallback() {
		mutedFallback = true;
		video.muted = true;

		var playRequest;
		try {
			playRequest = video.play();
		}
		catch (error) {
			reportPlaybackFailure(error, false);
			return;
		}

		if (playRequest && typeof playRequest.catch === 'function')
			playRequest.catch(function(error) {
				reportPlaybackFailure(error, false);
			});
	}

	function playWithSound(userInitiated) {
		loadVideo();
		if (video.ended)
			video.currentTime = 0;

		video.muted = false;
		video.volume = 1;

		var playRequest;
		try {
			playRequest = video.play();
		}
		catch (error) {
			if (!userInitiated && error && error.name === 'NotAllowedError')
				playMutedFallback();
			else
				reportPlaybackFailure(error, userInitiated);
			return;
		}

		if (playRequest && typeof playRequest.then === 'function')
			playRequest.then(function() {
				autoplayBlocked = false;
				mutedFallback = false;
				status.textContent = 'Video is playing with voiceover.';
			}).catch(function(error) {
				if (!userInitiated && error && error.name === 'NotAllowedError')
					playMutedFallback();
				else
					reportPlaybackFailure(error, userInitiated);
			});
	}

	function togglePlayback() {
		if (!video.paused && !video.ended) {
			video.pause();
			return;
		}

		autoplayBlocked = false;
		playWithSound(true);
	}

	video.addEventListener('pointerdown', function() {
		if (inViewport)
			togglePlayback();
	});

	video.addEventListener('keydown', function(event) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			togglePlayback();
		}
	});

	video.addEventListener('playing', function() {
		if (video.muted)
			status.textContent = 'Video is playing silently because your browser blocked sound autoplay. Tap the video once to enable voiceover.';
		else
			status.textContent = 'Video is playing with voiceover.';
	});

	video.addEventListener('pause', function() {
		if (video.ended)
			return;

		if (inViewport)
			status.textContent = 'Video paused. Tap the video to play again.';
		else
			status.textContent = 'Video paused while off-screen. Scroll back to resume.';
	});

	video.addEventListener('waiting', function() {
		if (inViewport)
			status.textContent = 'Loading video…';
	});

	video.addEventListener('error', function() {
		status.textContent = 'The video could not be loaded. Check your connection and try again.';
	});

	video.addEventListener('ended', function() {
		status.textContent = 'Video finished. Tap the video to replay it.';
	});

	if ('IntersectionObserver' in window) {
		var observer = new IntersectionObserver(function(entries) {
			for (var i = 0; i < entries.length; i++) {
				inViewport = entries[i].isIntersecting;

				if (inViewport) {
					loadVideo();
					if (mutedFallback) {
						video.muted = true;
						video.play().catch(function(error) {
							reportPlaybackFailure(error, false);
						});
					}
					else if (!autoplayBlocked)
						playWithSound(false);
				}
				else if (!video.paused)
					video.pause();
			}
		}, {
			rootMargin: '180px 0px',
			threshold: 0.2
		});

		observer.observe(video);
	}
	else {
		status.textContent = 'Autoplay is unavailable here. Tap the video to load and play it with voiceover.';
		video.addEventListener('pointerdown', function() {
			playWithSound(true);
		});
	}
})();
