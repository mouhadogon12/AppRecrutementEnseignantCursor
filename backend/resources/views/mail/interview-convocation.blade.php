<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Convocation entretien</title></head>
<body style="font-family:Arial,sans-serif;color:#004d33;">
    <p>Bonjour {{ $recipient->name }},</p>
    @if($recipientRole === 'candidat')
        <p>Vous etes convoque(e) pour un entretien dans le cadre de la campagne <strong>{{ $campaignTitle }}</strong>.</p>
    @else
        <p>Vous etes affecte(e) au jury pour l entretien du candidat <strong>{{ $candidateName }}</strong> ({{ $campaignTitle }}).</p>
    @endif
    <p><strong>Date :</strong> {{ $schedule->scheduled_at->format('d/m/Y H:i') }}</p>
    <p><strong>Lieu :</strong> {{ $schedule->location }}</p>
    <p>Merci de vous presenter a l heure indiquee.</p>
    <p style="color:#666;font-size:12px;">Universite Assane Seck de Ziguinchor — Recrutement EC</p>
</body>
</html>
