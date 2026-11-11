<?php

namespace App\Http\Requests\Application;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'candidat';
    }

    public function rules(): array
    {
        return [
            'campaign_id' => ['required', 'exists:campaigns,id'],
            'doctorat' => ['nullable', 'string', 'max:255'],
            'hdr_ou_these_etat' => ['nullable', 'string', 'max:255'],
            'annees_enseignement' => ['required', 'integer', 'min:0'],
            'polyvalence' => ['nullable', 'string'],
            'reseau_chercheurs' => ['nullable', 'string'],
            'conference_articles' => ['required', 'integer', 'min:0'],
            'review_articles' => ['required', 'integer', 'min:0'],
            'status' => ['required', Rule::in(['draft', 'submitted'])],
        ];
    }
}
