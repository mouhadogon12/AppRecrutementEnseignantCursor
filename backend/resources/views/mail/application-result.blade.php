<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Resultat</title>
</head>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #1a1a1a;">
    <p>Bonjour {{ $candidateName }},</p>
    <p>{!! nl2br(e($body)) !!}</p>
    <p>Cordialement,<br>L equipe du departement</p>
</body>
</html>
