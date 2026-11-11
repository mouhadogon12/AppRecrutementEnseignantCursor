<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    public function index(Request $request)
    {
        return User::query()
            ->whereIn('role', ['enseignant', 'chef_departement'])
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'role', 'department']);
    }
}
