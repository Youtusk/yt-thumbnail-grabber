document.addEventListener('DOMContentLoaded', () => {
    const inputUrl = document.getElementById('yt-url');
    const btnExtract = document.getElementById('btn-extract');
    const errorMsg = document.getElementById('error-message');
    const resultArea = document.getElementById('result-area');
    const imgPreview = document.getElementById('thumbnail-preview');
    const qualityBadge = document.getElementById('quality-badge');
    const btnDownloadHq = document.getElementById('btn-download-hq');
    const btnDownloadSd = document.getElementById('btn-download-sd');

    let currentVideoId = '';

    // Regex pour extraire l'ID vidéo YouTube de divers formats d'URL
    function extractVideoID(url) {
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
        const match = url.match(regex);
        return match ? match[1] : null;
    }

    function processUrl() {
        const url = inputUrl.value.trim();
        if (!url) return;

        const videoId = extractVideoID(url);

        if (videoId) {
            currentVideoId = videoId;
            errorMsg.classList.add('hidden');
            
            // L'URL de la qualité Max Res (parfois indisponible sur les très vieilles vidéos, mais standard aujourd'hui)
            const hqUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
            
            // On vérifie si l'image MaxRes existe en la chargeant
            const tempImg = new Image();
            tempImg.onload = function() {
                // YouTube retourne une image grise 120x90 si la miniature maxres n'existe pas
                if (this.width === 120) {
                    imgPreview.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                    qualityBadge.textContent = "HQ Standard";
                    qualityBadge.style.background = "rgba(245, 158, 11, 0.7)"; // Orange
                } else {
                    imgPreview.src = hqUrl;
                    qualityBadge.textContent = "4K MAX";
                    qualityBadge.style.background = "rgba(16, 185, 129, 0.7)"; // Vert
                }
                resultArea.classList.remove('hidden');
            };
            tempImg.src = hqUrl;

        } else {
            errorMsg.classList.remove('hidden');
            resultArea.classList.add('hidden');
        }
    }

    // Écouteurs d'événements
    btnExtract.addEventListener('click', processUrl);
    
    inputUrl.addEventListener('input', () => {
        // Auto-extract dès qu'on colle un lien valide
        if (inputUrl.value.length > 10) {
            processUrl();
        }
    });

    inputUrl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') processUrl();
    });

    // Fonction de téléchargement (ouvre dans un nouvel onglet pour esquiver CORS)
    function downloadImage(quality) {
        if (!currentVideoId) return;
        const fileName = quality === 'max' ? 'maxresdefault.jpg' : 'hqdefault.jpg';
        const url = `https://img.youtube.com/vi/${currentVideoId}/${fileName}`;
        
        // Sur les sites statiques sans serveur proxy, le moyen le plus sûr de "télécharger"
        // une image externe sans bloquer sur les règles CORS est de l'ouvrir dans un nouvel onglet.
        // L'utilisateur fera simplement Clic Droit -> Enregistrer l'image.
        window.open(url, '_blank');
    }

    btnDownloadHq.addEventListener('click', () => downloadImage('max'));
    btnDownloadSd.addEventListener('click', () => downloadImage('hq'));
});
