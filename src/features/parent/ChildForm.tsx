'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { rulesResolver } from '@/shared/form-resolver';
import { useCreateChild, useWorlds } from '@/data/hooks';
import { ALL_GRADES, gradeServed } from './grades';
import { ParentPage } from './ParentPage';
import { Avatar } from '@/game/avatar';
import { Button } from '@/ui/button';
import { FormField } from '@/ui/form-field';
import { Input } from '@/ui/input';
import { PinInput } from '@/ui/pin-input';
import { SwitchRow } from '@/game/switch-row';

const AVATARS = ['fox', 'owl', 'bear', 'cat', 'panda', 'rabbit', 'lion', 'turtle'];

/** Form to add a child profile (name, grade, avatar, PIN). */
export function ChildForm() {
  const t = useTranslations('screens.parent.childForm');
  const router = useRouter();
  const create = useCreateChild();
  const worlds = useWorlds().data;
  const [usePin, setUsePin] = useState(false);

  type Values = { display_name: string; grade: string; avatar_id: string; pin: string };
  const resolver = useMemo(
    () =>
      rulesResolver<Values>({
        display_name: (v) => (v.trim().length < 1 ? t('errors.name') : v.trim().length > 30 ? t('errors.nameLong') : null),
        grade: (v) => (v.length ? null : t('errors.grade')),
        avatar_id: (v) => (v.length ? null : t('errors.avatar')),
      }),
    [t],
  );
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver, defaultValues: { display_name: '', grade: '', avatar_id: 'fox', pin: '' } });

  async function onSubmit(v: Values) {
    if (usePin && v.pin.length !== 4) {
      setError('pin', { message: t('errors.pin') });
      return;
    }
    const child = await create.mutateAsync({
      display_name: v.display_name.trim(),
      grade: Number(v.grade),
      avatar_id: v.avatar_id,
      pin: usePin ? v.pin : undefined,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    router.replace(`/parent/children/${child.id}/consent`);
  }

  return (
    <ParentPage title={t('title')} backHref="/parent">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto flex w-full max-w-md flex-col gap-5">
        <FormField label={t('name')} htmlFor="display_name" hint={t('nameHint')} error={errors.display_name?.message} required>
          <Input
            id="display_name"
            autoComplete="off"
            maxLength={30}
            invalid={Boolean(errors.display_name)}
            aria-describedby={['display_name-hint', errors.display_name ? 'display_name-error' : ''].filter(Boolean).join(' ')}
            {...register('display_name')}
          />
        </FormField>

        <Controller
          control={control}
          name="grade"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="font-display font-semibold">{t('grade')}</legend>
              <div role="radiogroup" aria-label={t('grade')} className="grid grid-cols-3 gap-3">
                {ALL_GRADES.map((g) => {
                  const served = gradeServed(g, worlds);
                  const on = field.value === String(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={!served}
                      onClick={() => field.onChange(String(g))}
                      className={`lift flex min-h-12 flex-col items-center justify-center rounded-lg border-2 px-2 py-2 font-display font-semibold disabled:opacity-50 ${on ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line'}`}
                    >
                      {t('gradeOption', { grade: g })}
                      {!served && <span className="text-xs font-normal text-muted">{t('gradeSoon')}</span>}
                    </button>
                  );
                })}
              </div>
              {errors.grade && <p role="alert" className="mt-1 text-sm text-danger">{errors.grade.message}</p>}
            </fieldset>
          )}
        />

        <Controller
          control={control}
          name="avatar_id"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="font-display font-semibold">{t('avatar')}</legend>
              <div role="radiogroup" aria-label={t('avatar')} className="grid grid-cols-4 gap-3">
                {AVATARS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={field.value === id}
                    aria-label={id}
                    onClick={() => field.onChange(id)}
                    className={`lift flex items-center justify-center rounded-lg p-1 ring-4 ring-inset ${field.value === id ? 'ring-brand' : 'ring-transparent'}`}
                  >
                    <Avatar avatarId={id} name={id} size="lg" />
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        />

        <SwitchRow checked={usePin} onCheckedChange={setUsePin} label={t('pinSwitch')} description={t('pinHint')} />
        {usePin && (
          <Controller
            control={control}
            name="pin"
            render={({ field }) => <PinInput label={t('pin')} value={field.value} onChange={field.onChange} error={errors.pin?.message} />}
          />
        )}

        <Button type="submit" size="lg" fullWidth loading={create.isPending}>
          {t('submit')}
        </Button>
      </form>
    </ParentPage>
  );
}
