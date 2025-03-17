<script setup lang="ts">
import { computed } from 'vue';
import { useToast } from 'vue-toastification';
import { overrideName } from '../../helpers/nameOverride';
import type { UserObj } from '@/shared/types/user';
import { useNameMapping } from '../../composables/useNameMapping';
import { useCloned } from '@vueuse/core';
import { blockUser } from '../../helpers/api';
import { errorMessages } from '../../variables/toastMessages';
import { vAutoAnimate } from '@formkit/auto-animate';
import { autoAnimateOptions } from '../../variables/animate';
import { useVoteId } from '../../composables/useVoteId';
import BlockButton from '../shared/BlockButton.vue';
import AddButton from '../shared/AddButton.vue';
import FreezeJoinToggle from './FreezeJoinToggle.vue';
import Explanation from '../shared/Explanation.vue';
import ExplanationHeader from '../shared/ExplanationHeader.vue';

const toast = useToast();
const { voteId } = useVoteId();

const props = defineProps<{
  connectedUsers: UserObj[];
  isJoinEnabled: boolean;
}>();

const userPublicIds = computed(() => props.connectedUsers.map(({ userPublicId }) => userPublicId));
const { nameMapping } = useNameMapping(userPublicIds);

const mappedConnectedUsers = computed(() =>
  props.connectedUsers.map(({ userPublicId, userName, isBlocked }) => ({
    userName: overrideName(userPublicId, nameMapping.value) ?? userName,
    userPublicId,
    isBlocked,
  }))
);

const { cloned } = useCloned(mappedConnectedUsers);

const validUsers = computed(() => cloned.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => cloned.value.filter((item) => item.isBlocked));

const changeBlockStatus = (user: UserObj, newStatus?: boolean) => (user.isBlocked = newStatus ?? !user.isBlocked);

const emit = defineEmits(['block']);

// optimistic rendering for better UX
async function requestBlockStatusChange(user: UserObj) {
  const oldBlockStatus = user.isBlocked; // temporary tracking variable
  try {
    changeBlockStatus(user);
    const isBlocked = await blockUser(voteId.value, user.userPublicId, !oldBlockStatus); // variable to store the actual state on the server
    changeBlockStatus(user, Boolean(isBlocked));
    if (isBlocked === !oldBlockStatus) {
      emit('block'); // if client and server agree on the correct state, broadcast the change
    } else {
      changeBlockStatus(user, isBlocked); // if in doubt, use server state
      toast.error(errorMessages.blockFailed); // if they don't agree, notify the user about the mismatch
    }
  } catch (e) {
    changeBlockStatus(user, oldBlockStatus); // if there's an error somewhere in between, revert to the old state
    console.error(e);
  }
}
</script>

<template>
  <article class="user-sections">
    <div class="section-header">
      <ExplanationHeader>
        <h3>Teilnehmende</h3>
        <Explanation title="Blockieren">
          <p>
            Wenn nicht stimmberechtigte Personen beitreten, können diese hier aus der Abstimmung entfernt werden. Die
            Blockierung gilt nur für diese Abstimmung, nicht für zukünftige.
          </p>
          <p>Blockierte Personen können immer noch zuschauen.</p>
          <p>
            Wenn der Beitritt per Schalter deaktiviert wird, werden alle neuen Verbindungen blockiert, inklusive denen
            von stimmberechtigten Personen wenn sie sich neu verbinden. Bestehende Verbindungen werden nicht
            beeinträchtigt. Personen können weiterhin manuell blockiert oder entblockt werden.
          </p>
        </Explanation>
      </ExplanationHeader>
      <FreezeJoinToggle :join-enabled="isJoinEnabled" />
    </div>
    <article>
      <h4>Aktiv</h4>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in validUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <BlockButton
            title="Blockieren"
            @click="requestBlockStatusChange(user)"
          />
          <span> {{ user.userName }}</span>
        </div>
      </div>
    </article>

    <article>
      <h4>Blockiert</h4>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in blockedUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <AddButton
            title="Entblocken"
            @click="requestBlockStatusChange(user)"
          />
          <span>{{ user.userName }}</span>
        </div>
      </div>
    </article>
  </article>
</template>

<style scoped>
.user-sections {
  flex: 1;

  .section-header {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    justify-content: space-between;
    margin-block-end: 1rem;

    & > * {
      margin-block-end: 0;
    }
  }

  .user-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .user-item {
      display: flex;
      align-items: baseline;
      gap: 1rem;
    }
  }
}
</style>
