import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseServiceKey || supabaseServiceKey.includes('REPLACE') || supabaseServiceKey.startsWith('sb_publishable_')) {
  console.error('SUPABASE_SERVICE_ROLE_KEY is missing or invalid. It MUST be the SECRET service_role key (starts with sb_secret_ or eyJ...), NOT the publishable sb_publishable_... key. Get it from Supabase Dashboard > Settings > API.');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  global: {
    headers: {
      Authorization: `Bearer ${supabaseServiceKey}`,
    },
  },
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      password,
      startTime,
      endTime,
      commissionType,
      commissionRate,
      commissionFixedAmount,
      salaryPeriod,
      baseSalary,
      workDays,
      serviceIds,
      ownerUserId, // the business owner's user_id
    } = body;

    if (!email || !password || !name || !ownerUserId) {
      return NextResponse.json({ error: 'Faltan campos requeridos (email, password, name, ownerUserId)' }, { status: 400 });
    }

    // Check if an Auth user with this email already exists (e.g. from previous test)
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    if (listError) {
      console.error('Error listing users:', listError);
    }

    const existingUser = users?.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());

    let authUserId: string;
    let reusedAuth = false;
    if (existingUser) {
      authUserId = existingUser.id;
      // Update the password on the existing Auth user
      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(authUserId, { password });
      if (updateErr) {
        console.error('Error updating password for existing user:', updateErr);
        return NextResponse.json({ error: 'Error actualizando contraseña del usuario existente: ' + updateErr.message }, { status: 400 });
      }
      reusedAuth = true;
    } else {
      // Create new Auth user
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) {
        console.error('Error creating auth user:', authError);
        if (authError.message.includes('Bearer token') || authError.message.includes('service_role')) {
          return NextResponse.json({ 
            error: 'La SERVICE_ROLE_KEY no es válida o no tiene permisos de admin. Asegúrate de usar la clave secreta (sb_secret_... o eyJ...) del service_role en .env.local, no la publishable sb_publishable_... . Reinicia el servidor después de cambiar .env.local.' 
          }, { status: 400 });
        }
        return NextResponse.json({ error: authError.message }, { status: 400 });
      }

      authUserId = authUser.user.id;
    }

    // 2. Generate a barbero id (simple, or use uuid)
    const barberoId = `bar-${Date.now()}`;

    // 3. Insert into barberos table with auth_user_id linked, user_id = owner
    const { error: insertError } = await supabaseAdmin.from('barberos').insert({
      id: barberoId,
      user_id: ownerUserId,
      auth_user_id: authUserId,
      nombre: name,
      email: email,  // store email for admin display
      password: password,  // store plain for admin visibility (prototype only)
      foto_url: '',
      service_ids: serviceIds || [],
      work_days: workDays || [1,2,3,4,5,6],
      start_time: startTime,
      end_time: endTime,
      breaks: [],
      commission_type: commissionType || 'percentage',
      commission_rate: commissionRate || 0,
      commission_fixed_amount: commissionFixedAmount || 0,
      salary_period: salaryPeriod || 'weekly',
      base_salary: baseSalary || 0,
      active: true,
    });

    if (insertError) {
      console.error('Error inserting barbero:', insertError);
      // Only delete the auth user if we just created it (don't delete existing users)
      if (!reusedAuth) {
        await supabaseAdmin.auth.admin.deleteUser(authUserId);
      }
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      barberoId, 
      authUserId,
      email,
      password, // return so admin can see it
      message: reusedAuth 
        ? 'Colaborador vinculado a usuario existente de Auth (actualizamos la contraseña). El usuario puede iniciar sesión con el correo y contraseña.' 
        : 'Colaborador creado exitosamente con nuevo usuario de Auth. El usuario puede iniciar sesión con el correo y contraseña.' 
    });

  } catch (error: any) {
    console.error('Error in create-colaborador:', error);
    return NextResponse.json({ error: error.message || 'Error interno' }, { status: 500 });
  }
}