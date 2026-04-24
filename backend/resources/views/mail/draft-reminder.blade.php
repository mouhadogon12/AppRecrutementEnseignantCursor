<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
</head>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #1a1a1a;">
    <p>Bonjour {{ $candidateName }},</p>
    <p>Nous avons remarque que votre candidature pour <strong>{{ $campaignTitle }}</strong> est encore en <strong>brouillon</strong>.</p>
    @if($closeDate)
        <p>La date limite de depot est le <strong>{{ \Illuminate\Support\Carbon::parse($closeDate)->format('d/m/Y') }}</strong>.</p>
    @endif
    <p>Merci de finaliser et soumettre votre dossier avant la cloture.</p>
    <p>Cordialement</p>
</body>
</html>
