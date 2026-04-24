<?php

namespace Database\Seeders;

use App\Models\Campaign;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->delete();
        Campaign::query()->delete();

        User::create([
            'name' => 'Chef Departement',
            'email' => 'chef@univ.test',
            'password' => Hash::make('password123'),
            'role' => 'chef_departement',
            'department' => 'Informatique',
        ]);

        User::create([
            'name' => 'Enseignant Evaluateur',
            'email' => 'enseignant@univ.test',
            'password' => Hash::make('password123'),
            'role' => 'enseignant',
            'department' => 'Informatique',
        ]);

        User::create([
            'name' => 'Candidat Demo',
            'email' => 'candidat@univ.test',
            'password' => Hash::make('password123'),
            'role' => 'candidat',
        ]);

        Campaign::create([
            'title' => 'Recrutement Maitre de Conferences 2026',
            'description' => 'Campagne de recrutement des enseignants-chercheurs.',
            'open_date' => now()->toDateString(),
            'close_date' => now()->addMonths(2)->toDateString(),
            'status' => 'open',
        ]);
    }
}
