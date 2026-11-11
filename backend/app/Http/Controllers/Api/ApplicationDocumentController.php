<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Services\DossierCompletenessService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ApplicationDocumentController extends Controller
{
    public function __construct(private DossierCompletenessService $completenessService) {}

    private function authorizeApplicationAccess(Request $request, Application $application): void
    {
        if ($request->user()->role === 'candidat') {
            abort_if($application->candidate_id !== $request->user()->id, 403, 'Acces interdit.');
        }
    }

    public function index(Request $request, Application $application)
    {
        $this->authorizeApplicationAccess($request, $application);

        return $application->documents()->latest()->get();
    }

    public function store(Request $request, Application $application)
    {
        abort_if($request->user()->role !== 'candidat', 403, 'Seul le candidat peut deposer des documents.');
        abort_if($application->candidate_id !== $request->user()->id, 403, 'Acces interdit.');

        if ($request->hasFile('files')) {
            $data = $request->validate([
                'files' => ['required', 'array', 'min:1', 'max:30'],
                'files.*' => ['file', 'mimes:pdf', 'max:15360'],
                'kind' => ['required', Rule::in(['cv', 'doctorat', 'hdr', 'articles', 'autre'])],
            ]);

            $created = [];
            foreach ($request->file('files') as $file) {
                $created[] = $this->storeOneFile($application, $file, $data['kind']);
            }

            $application->load('documents');

            return response()->json([
                'documents' => $created,
                'completeness' => $this->completenessService->assess($application),
            ], 201);
        }

        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf', 'max:15360'],
            'kind' => ['required', Rule::in(['cv', 'doctorat', 'hdr', 'articles', 'autre'])],
        ]);

        $doc = $this->storeOneFile($application, $data['file'], $data['kind']);
        $application->load('documents');

        return response()->json([
            'document' => $doc,
            'completeness' => $this->completenessService->assess($application),
        ], 201);
    }

    private function storeOneFile(Application $application, $file, string $kind): ApplicationDocument
    {
        $dir = 'application_documents/'.$application->id;
        $storedPath = Storage::disk('local')->putFile($dir, $file);

        return ApplicationDocument::create([
            'application_id' => $application->id,
            'kind' => $kind,
            'original_filename' => $file->getClientOriginalName(),
            'path' => $storedPath,
            'mime' => $file->getClientMimeType() ?? 'application/pdf',
            'size' => $file->getSize(),
        ]);
    }

    public function download(Request $request, Application $application, ApplicationDocument $document): StreamedResponse
    {
        $this->authorizeApplicationAccess($request, $application);
        abort_if($document->application_id !== $application->id, 404);

        abort_unless(Storage::disk('local')->exists($document->path), 404, 'Fichier introuvable.');

        return Storage::disk('local')->download($document->path, $document->original_filename);
    }

    public function destroy(Request $request, Application $application, ApplicationDocument $document)
    {
        abort_if($request->user()->role !== 'candidat', 403, 'Seul le candidat peut supprimer ses documents.');
        abort_if($application->candidate_id !== $request->user()->id, 403, 'Acces interdit.');
        abort_if($document->application_id !== $application->id, 404);

        Storage::disk('local')->delete($document->path);
        $document->delete();

        return response()->json(['message' => 'Document supprime.']);
    }
}
